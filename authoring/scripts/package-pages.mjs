import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';
const root=process.cwd(),out=process.argv[2];assert(out&&path.isAbsolute(out),'用法：node scripts/package-pages.mjs /绝对路径/新发布目录');assert.equal(execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'}).trim(),'','先提交并核对网站源码，再制作可追溯发布包');
const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),catalog=JSON.parse(fs.readFileSync('content/catalog.json','utf8'));fs.mkdirSync(out);fs.cpSync('dist',path.join(out,'site'),{recursive:true});
const build={website_commit:commit,snapshot_id:catalog.snapshot_id,paper:'2611.18359v1',code:catalog.sources.find(s=>s.kind==='code').version,robot_runtime_verified:false};fs.writeFileSync(path.join(out,'site/build-info.json'),JSON.stringify(build,null,2)+'\n');fs.writeFileSync(path.join(out,'site/.nojekyll'),'');fs.writeFileSync(path.join(out,'site/credits.txt'),'论文：Envisioning Agentic Robotics: A New Era of Robotic Systems\nGrid Robotics、Qingfeng Lan等，arXiv 2611.18359v1\n原文：https://arxiv.org/html/2611.18359v1\n许可：CC BY 4.0，https://creativecommons.org/licenses/by/4.0/\n本站提供中文讲解与重新组织的架构图。\n');
const authoring=path.join(out,'authoring');fs.mkdirSync(authoring);for(const name of ['package.json','package-lock.json','tsconfig.json','tsconfig.tests.json','vite.config.mjs','index.html','GLOSSARY.md'])fs.copyFileSync(name,path.join(authoring,name));
for(const name of ['scripts','tests','public'])fs.cpSync(name,path.join(authoring,name),{recursive:true});fs.cpSync('src',path.join(authoring,'src'),{recursive:true,filter:p=>p!==path.join(root,'src/generated')&&p!=='src/generated'});
for(const name of ['catalog','schema','teaching-guide','reading-structure','visual-layouts','paper-overview-layout','overview-layout','harness-layouts','walkthroughs','source-screens','versions']){fs.mkdirSync(path.join(authoring,'content'),{recursive:true});fs.copyFileSync('content/'+name+'.json',path.join(authoring,'content/'+name+'.json'));}
fs.mkdirSync(path.join(authoring,'content/research'),{recursive:true});fs.copyFileSync('content/research/h02-index.json',path.join(authoring,'content/research/h02-index.json'));
for(const chapter of catalog.chapters){fs.mkdirSync(path.dirname(path.join(authoring,chapter.path)),{recursive:true});fs.copyFileSync(chapter.path,path.join(authoring,chapter.path));}
fs.mkdirSync(path.join(authoring,'docs'));fs.copyFileSync('docs/MAINTENANCE.public.md',path.join(authoring,'docs/MAINTENANCE.public.md'));fs.copyFileSync('docs/MAINTENANCE.public.md',path.join(out,'MAINTENANCE.md'));
fs.writeFileSync(path.join(authoring,'.gitignore'),'node_modules/\ndist/\n.local/\nevidence/\nsrc/generated/\n');fs.writeFileSync(path.join(out,'.gitignore'),'.local/\n');
fs.writeFileSync(path.join(out,'README.md'),'# 具身架构图谱\n\n论文架构、风行·天枢系统与双向接口学习网站。\n\n网站：https://herialzhang.github.io/architecture-explorer/\n\n固定论文2611.18359v1，源码快照'+build.code+'。源码存在、装配与机器人运行分别说明。\n\n- authoring/：本发布版唯一可编辑的网站内容和前端源文件。\n- site/：已在本机构建并验收的静态成品，不手工修改。\n- release.json：网站源提交、固定版本、文件SHA256和产物身份。\n- MAINTENANCE.md：修改、验证、版本更新及发布方法。\n\nGitHub Actions只部署site目录，不运行机器人软件。原始取证和机器人源码归档不在此仓库。论文来源与原文地址在网页的截图依据中保留。\n');
fs.mkdirSync(path.join(out,'.github/workflows'),{recursive:true});fs.writeFileSync(path.join(out,'.github/workflows/pages.yml'),`name: Deploy reviewed static website
on:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  upload:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262
      - uses: actions/upload-pages-artifact@56afc609e74202658d3ffba0e8f6dda462b719fa
        with:
          path: site
  deploy:
    needs: upload
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Publish reviewed artifact
        id: deployment
        uses: actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e
`);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en')).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[{path:path.relative(out,path.join(dir,e.name)).replaceAll(path.sep,'/'),sha256:digest(fs.readFileSync(path.join(dir,e.name))),bytes:fs.statSync(path.join(dir,e.name)).size}]);}
const site_files=files(path.join(out,'site')),source_files=files(authoring),release={...build,artifact_sha256:digest(JSON.stringify(site_files)),site_files,source_files};fs.writeFileSync(path.join(out,'release.json'),JSON.stringify(release,null,2)+'\n');console.log(JSON.stringify({out,website_commit:commit,artifact_sha256:release.artifact_sha256,site_files:site_files.length,site_bytes:site_files.reduce((n,f)=>n+f.bytes,0),source_files:source_files.length}));
