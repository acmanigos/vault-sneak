// Manual release for an existing branch-based GitHub Pages site.
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trimEnd()
const run=(cmd,...args)=>execFileSync(cmd,args,{stdio:'inherit'})
const clean=()=>{
  if(git('status','--porcelain') || git('branch','--show-current')!=='main')
    throw Error('Release only from a clean main checkout.')
}
clean()
run('git','fetch','origin','refs/heads/main:refs/remotes/origin/main',
    'refs/heads/gh-pages:refs/remotes/origin/gh-pages')
const source=git('rev-parse','HEAD')
const parent=git('rev-parse','origin/gh-pages')
if(source!==git('rev-parse','origin/main'))throw Error('Sync main with origin before releasing.')
const tests=readdirSync('tests').filter(f=>f.endsWith('.test.js')).map(f=>'tests/'+f)
if(!tests.length)throw Error('No test files found')
run(process.execPath,'--test',...tests)
clean()
if(source!==git('rev-parse','HEAD'))throw Error('Source changed while testing.')
git('cat-file','-e',source+':dist/index.html')
const marker=git('rev-parse',parent+':.nojekyll')
const entries=git('ls-tree','-z',source+':dist')
const tree=execFileSync('git',['mktree','-z'],{
  input:'100644 blob '+marker+'\t.nojekyll\0'+entries,encoding:'utf8'
}).trim()
if(tree===git('rev-parse',parent+'^{tree}')){
  console.log('Pages already matches this build.')
}else{
  const commit=git('commit-tree',tree,'-p',parent,'-m','Publish Vault Sneak '+source)
  run('git','push','origin',commit+':refs/heads/gh-pages')
  console.log('Submitted Pages release '+commit+'. Check the Pages build on GitHub.')
}
