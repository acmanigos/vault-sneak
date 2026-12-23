import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
const types = {'.svg':'image/svg+xml','.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css'}
createServer(async (req,res) => {
  try {
    const file = req.url.split('?')[0].replace(/^\/$/, '/index.html')
    const type = types[extname(file)]
    if (!type || !/^\/[a-zA-Z0-9_./-]+$/.test(file) || file.includes('..')) throw Error()
    const content = await readFile(new URL('./dist'+file, import.meta.url))
    res.writeHead(200, {'Content-Type':type,'Cache-Control':'no-store'})
    res.end(content)
  } catch { res.writeHead(404).end() }
}).listen(8080,'127.0.0.1',()=>console.log('Vault Sneak at http://127.0.0.1:8080'))
