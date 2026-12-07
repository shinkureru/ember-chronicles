import {describe, it, expect} from 'vitest';
import ts from 'typescript';
import {readFileSync, readdirSync} from 'node:fs';
import {resolve, relative, isAbsolute, sep, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const game=resolve(root,'src/game');
const storage=join(game,'state/storage.ts');
const configPath=join(root,'tsconfig.json');
const raw=ts.readConfigFile(configPath,ts.sys.readFile);
if(raw.error) throw new Error(ts.flattenDiagnosticMessageText(raw.error.messageText,'\n'));
const config=ts.parseJsonConfigFileContent(raw.config,ts.sys,root);
function walk(dir:string):string[]{
 return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):
  /\.tsx?$/.test(e.name)?[join(dir,e.name)]:[]);
}
function inside(base:string,path:string){
 const rel=relative(base,path);
 return rel!== '..' && !rel.startsWith('..'+sep) && !isAbsolute(rel);
}
const browserNames=new Set(['window','document','localStorage','sessionStorage','setTimeout','setInterval','requestAnimationFrame','cancelAnimationFrame','clearTimeout','clearInterval','ResizeObserver']);
function violations(file:string,source:string):string[]{
 const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
 const problems:string[]=[];
 const add=(node:ts.Node,message:string)=>{
  const line=ast.getLineAndCharacterOfPosition(node.getStart(ast)).line+1;
  problems.push(relative(root,file)+':'+line+' '+message);
 };
 const check=(node:ts.Node, spec:ts.Node|undefined)=>{
  if(!spec || !ts.isStringLiteralLike(spec)){add(node,'non-literal module dependency');return;}
  const target=ts.resolveModuleName(spec.text,file,config.options,ts.sys).resolvedModule?.resolvedFileName;
  if(!target || !inside(game,resolve(target)) || resolve(target)===storage)
   add(node,'forbidden core dependency: '+spec.text);
 };
 function visit(node:ts.Node){
  if(ts.isImportDeclaration(node)||ts.isExportDeclaration(node)){
   if(node.moduleSpecifier)check(node,node.moduleSpecifier);
  }else if(ts.isImportEqualsDeclaration(node)&&ts.isExternalModuleReference(node.moduleReference)){
   check(node,node.moduleReference.expression);
  }else if(ts.isImportTypeNode(node)){
   check(node,ts.isLiteralTypeNode(node.argument)?node.argument.literal:undefined);
  }else if(ts.isCallExpression(node)&&(node.expression.kind===ts.SyntaxKind.ImportKeyword||
    (ts.isIdentifier(node.expression)&&node.expression.text==='require'))){
   check(node,node.arguments[0]);
  }
  if(ts.isIdentifier(node)&&browserNames.has(node.text))add(node,'browser/timer identifier in core: '+node.text);
  ts.forEachChild(node,visit);
 }
 visit(ast);
 return problems;
}
describe('engineering architecture dependency guard',()=>{
 const fixture=join(game,'engine/rules.ts');
 it('keeps all core files inside game without storage, browser or UI dependencies',()=>{
  expect(config.errors).toEqual([]);
  const paths=[...walk(join(game,'engine')),...walk(join(game,'data')),...walk(join(game,'types')),join(game,'state/initial.ts')];
  expect(paths.length).toBeGreaterThan(30);
  expect(paths.flatMap(p=>violations(p,readFileSync(p,'utf8')))).toEqual([]);
 });
 it('accepts genuine internal imports, re-exports and type queries',()=>{
  expect(violations(fixture,"import type {GameState} from '../types'; export {ITEMS} from '../data/items'; type T=import('../types').GameState; import('../data/items');")).toEqual([]);
 });
 it('rejects external packages, UI imports and storage even when type-only or re-exported',()=>{
  const errors=violations(fixture,"import type {ReactNode} from 'react'; export * from '../../app/GameContext'; import('../state/storage'); type T=import('../../features/chapter/ChapterPage');");
  expect(errors).toHaveLength(4);
 });
 it('rejects non-literal dynamic imports, unresolved paths, require and import-equals escapes',()=>{
  expect(violations(fixture,"import(name); import('./missing'); require('../../hooks/usePageLifecycle'); import ctx=require('../../app/GameContext');")).toHaveLength(4);
 });
 it('rejects direct browser or timer names, but not comments or strings',()=>{
  expect(violations(fixture,"// document\n const x='window';")).toEqual([]);
  expect(violations(fixture,"window.setTimeout(()=>localStorage.getItem('x'),1);")).toHaveLength(3);
 });
 it('keeps locked installs and browser checks in both CI workflows',()=>{
  for(const file of ['validate-pr.yml','deploy.yml']){
   const y=readFileSync(join(root,'.github/workflows',file),'utf8');
   expect(y).toContain('npm ci --no-audit --no-fund');
   expect(y).toContain('npm run build');
   expect(y).toContain('npm test');
   expect(y).toContain('npm run perf:smoke');
   expect(y).toContain('perf-report.json');
  }
  const pkg=JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
  const lock=JSON.parse(readFileSync(join(root,'package-lock.json'),'utf8'));
  expect(lock.packages[''].version).toBe(pkg.version);
  expect(lock.packages[''].dependencies).toEqual(pkg.dependencies);
  expect(lock.packages[''].devDependencies).toEqual(pkg.devDependencies);
 });
});
