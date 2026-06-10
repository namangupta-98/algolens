// eslint-disable-next-line @typescript-eslint/no-require-imports
const babelParser = require('@babel/parser') as typeof import('@babel/parser')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const generate = require('@babel/generator').default as (typeof import('@babel/generator'))['default']
// eslint-disable-next-line @typescript-eslint/no-require-imports
const traverse = require('@babel/traverse').default as (typeof import('@babel/traverse'))['default']
// eslint-disable-next-line @typescript-eslint/no-require-imports
const t = require('@babel/types') as typeof import('@babel/types')

export interface InstrumentResult {
  code: string
  error?: string
  lineCount: number
}

export function instrument(sourceCode: string): InstrumentResult {
  let ast: ReturnType<typeof babelParser.parse>
  try {
    ast = babelParser.parse(sourceCode, {
      sourceType: 'module',
      plugins: ['typescript'],
      errorRecovery: true,
    })
  } catch (e) {
    return {
      code: sourceCode,
      error: e instanceof Error ? e.message : 'Parse error',
      lineCount: sourceCode.split('\n').length,
    }
  }

  let stepCounter = 0

  traverse(ast, {
    VariableDeclaration(path) {
      for (const declarator of path.node.declarations) {
        if (!declarator.init) continue
        if (isObsCall(declarator.init)) continue

        const nameLiteral = getPatternName(declarator.id)
        declarator.init = makeObsCall('assign', path.node.loc?.start.line ?? 0, {
          name: t.stringLiteral(nameLiteral),
          value: declarator.init,
          desc: t.templateLiteral(
            [
              t.templateElement({ raw: `${nameLiteral} = `, cooked: `${nameLiteral} = ` }),
              t.templateElement({ raw: '', cooked: '' }, true),
            ],
            [declarator.init]
          ),
        })
        stepCounter++
      }
    },

    AssignmentExpression(path) {
      if (isObsCall(path.node.right)) return
      if (path.parent && t.isVariableDeclarator(path.parent)) return

      const nameLiteral = getPatternName(path.node.left)
      path.node.right = makeObsCall('assign', path.node.loc?.start.line ?? 0, {
        name: t.stringLiteral(nameLiteral),
        value: path.node.right,
        desc: t.stringLiteral(`${nameLiteral} assigned`),
      })
      stepCounter++
    },

    UpdateExpression(path) {
      if (path.parent && t.isExpressionStatement(path.parent)) {
        const varName = t.isIdentifier(path.node.argument)
          ? path.node.argument.name
          : '?'
        const operator = path.node.operator
        const obsCall = makeObsCallVoid('assign', path.node.loc?.start.line ?? 0, {
          name: t.stringLiteral(varName),
          value: path.node.argument as t.Expression,
          desc: t.stringLiteral(`${varName}${operator}`),
        })
        path.parentPath?.replaceWith(
          t.expressionStatement(
            t.sequenceExpression([path.node, obsCall])
          )
        )
        stepCounter++
      }
    },

    IfStatement(path) {
      if (isObsCall(path.node.test)) return
      const line = path.node.loc?.start.line ?? 0
      path.node.test = makeObsCall('compare', line, {
        desc: t.stringLiteral(`if (${getExprText(path.node.test)})`),
        value: path.node.test,
      })
      stepCounter++
    },

    ForStatement(path) {
      const line = path.node.loc?.start.line ?? 0
      const guardStmt = makeLoopGuardStatement(line)
      ensureBlock(path.node)
      const body = path.node.body as t.BlockStatement
      if (!hasLoopGuard(body)) {
        body.body.unshift(guardStmt)
      }
    },

    WhileStatement(path) {
      const line = path.node.loc?.start.line ?? 0
      const guardStmt = makeLoopGuardStatement(line)
      ensureBlock(path.node)
      const body = path.node.body as t.BlockStatement
      if (!hasLoopGuard(body)) {
        body.body.unshift(guardStmt)
      }
    },

    CallExpression(path) {
      if (isObsCall(path.node)) return
      if (isConsoleCall(path.node)) return
      if (!t.isIdentifier(path.node.callee)) return
      if (path.parent && isObsCall(path.parent as t.Node)) return

      const fnName = path.node.callee.name
      const line = path.node.loc?.start.line ?? 0
      const wrapped = makeObsCall('call', line, {
        fn: t.stringLiteral(fnName),
        desc: t.stringLiteral(`${fnName}() called`),
        value: path.node,
      })
      path.replaceWith(wrapped)
      path.skip()
      stepCounter++
    },

    ReturnStatement(path) {
      const line = path.node.loc?.start.line ?? 0
      if (path.node.argument && !isObsCall(path.node.argument)) {
        path.node.argument = makeObsCall('return', line, {
          desc: t.stringLiteral('return'),
          value: path.node.argument,
        })
        stepCounter++
      }
    },
  })

  const output = generate(ast, {
    retainLines: false,
    compact: false,
    concise: false,
  })

  return {
    code: output.code,
    lineCount: sourceCode.split('\n').length,
  }
}

function makeObsCall(
  type: string,
  line: number,
  props: Record<string, t.Expression>
): t.CallExpression {
  const { value, ...rest } = props
  const metaObj = t.objectExpression([
    t.objectProperty(t.identifier('type'), t.stringLiteral(type)),
    t.objectProperty(t.identifier('line'), t.numericLiteral(line)),
    ...Object.entries(rest).map(([k, v]) =>
      t.objectProperty(t.identifier(k), v as t.Expression)
    ),
  ])

  return t.callExpression(t.identifier('__obs__'), [
    metaObj,
    ...(value ? [value as t.Expression] : []),
  ])
}

function makeObsCallVoid(
  type: string,
  line: number,
  props: Record<string, t.Expression>
): t.CallExpression {
  const { value, ...rest } = props
  const metaObj = t.objectExpression([
    t.objectProperty(t.identifier('type'), t.stringLiteral(type)),
    t.objectProperty(t.identifier('line'), t.numericLiteral(line)),
    ...Object.entries(rest).map(([k, v]) =>
      t.objectProperty(t.identifier(k), v as t.Expression)
    ),
    ...(value ? [t.objectProperty(t.identifier('value'), value as t.Expression)] : []),
  ])
  return t.callExpression(t.identifier('__obs__'), [metaObj])
}

function makeLoopGuardStatement(line: number): t.ExpressionStatement {
  return t.expressionStatement(
    t.callExpression(t.identifier('__guard__'), [t.numericLiteral(line)])
  )
}

function isObsCall(node: t.Node): boolean {
  return (
    t.isCallExpression(node) &&
    t.isIdentifier(node.callee) &&
    (node.callee.name === '__obs__' || node.callee.name === '__guard__')
  )
}

function hasLoopGuard(block: t.BlockStatement): boolean {
  return block.body.some(
    (stmt) =>
      t.isExpressionStatement(stmt) &&
      t.isCallExpression(stmt.expression) &&
      t.isIdentifier(stmt.expression.callee) &&
      stmt.expression.callee.name === '__guard__'
  )
}

function isConsoleCall(node: t.CallExpression): boolean {
  return (
    t.isMemberExpression(node.callee) &&
    t.isIdentifier(node.callee.object) &&
    node.callee.object.name === 'console'
  )
}

function ensureBlock(node: t.ForStatement | t.WhileStatement): void {
  if (!t.isBlockStatement(node.body)) {
    node.body = t.blockStatement([t.expressionStatement(node.body as t.Expression)])
  }
}

function getPatternName(node: t.LVal | t.Expression): string {
  if (t.isIdentifier(node)) return node.name
  if (t.isMemberExpression(node)) {
    const obj = getPatternName(node.object as t.Expression)
    const prop = t.isIdentifier(node.property)
      ? node.property.name
      : t.isNumericLiteral(node.property)
      ? String(node.property.value)
      : '?'
    return `${obj}[${prop}]`
  }
  return '(expr)'
}

function getExprText(node: t.Expression): string {
  if (t.isIdentifier(node)) return node.name
  if (t.isBinaryExpression(node)) {
    return `${getExprText(node.left as t.Expression)} ${node.operator} ${getExprText(node.right as t.Expression)}`
  }
  if (t.isMemberExpression(node)) {
    return `${getExprText(node.object as t.Expression)}[${getExprText(node.property as t.Expression)}]`
  }
  return '...'
}
