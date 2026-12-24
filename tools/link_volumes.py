"""把一卷遊戲接上「上一卷、下一卷、目錄」。用法：link_volumes.py 資料夾 卷名代號
只改 index.html、js/main.js、js/book.js，並放進 js/volumes.js 和 fonts/volumes.woff2。每一處都要剛好找到一次，找不到就停下來。"""
import hashlib, re, shutil, sys
folder, book = sys.argv[1].rstrip('/') + '/', sys.argv[2]; read = lambda name: open(folder + name, encoding='utf8').read(); write = lambda name, text: open(folder + name, 'w', encoding='utf8').write(text)
def once(text, pattern, replacement, required=True):
    result, count = re.subn(pattern, lambda _: replacement, text); assert count == 1 or (count == 0 and not required), (book, pattern, count); return result
page, main = read('index.html'), read('js/main.js')
# 舊的入口
page = once(page, r'(?<=經卷與設定</button>)(?:<a [^>]*>[^<]*</a>|<span id="companions"></span>)+(?=</div>)', '')
page = once(page, r'(?<=回到開頭</button>)<a id="(?:nextBook|finNextBook)"[^>]*>[^<]*</a>', '', book in ('genesis', 'joshua'))
page = once(page, r'/\* 下一卷書的入口 \*/\na\.exodus\{[^\n]*\n', '', book == 'genesis'); page = once(page, r'#companions\{display:contents\}(?:@media\(max-width:900px\)\{#home #companions\{[^}]*\}\})?', '', book in ('numbers', 'deuteronomy', 'judges'))
main = once(main, r" \$\('(?:nextBook|finNextBook)'\)\.hidden = !isLastChapter;", '', book in ('genesis', 'joshua'))
main = once(main, r"\$\('companion'\)\.textContent = BOOK\.companion\.label; \$\('companion'\)\.href = BOOK\.companion\.url; |\$\('companions'\)\.append\(\.\.\.BOOK\.companions\.map\(.*?\)\)\); (?=\$\('fintext'\))|BOOK\.companions\.forEach\(.*?\}\)\)\); |const linkTo = .*?linkTo\('finNextBook', BOOK\.nextBook\);\n", '', book != 'genesis')
# 新的入口
main = once(main, r"(?=\$\('fintext'\)\.onclick)", 'linkVolumes(' + ("'genesis'" if book == 'genesis' else 'BOOK.id') + '); ')
main = once(main, r"(?=\$\('finmore'\)\.textContent = isLastChapter)", 'showNextVolume(isLastChapter); ')
imports = list(re.finditer(r'^import [^\n]*\n', main, re.M))[-1]; main = main[:imports.end()] + "import { linkVolumes, showNextVolume } from './volumes.js';\n" + main[imports.end():]
write('js/main.js', main)
if book != 'genesis':
    info = read('js/book.js'); info = once(info, r"  (?:companion: \{[^\n]*\n|companions: \[\{[^\n]*\n|companions: \[\n(?:    [^\n]*\n)+  \],\n|previousBook: [^\n]*\n  nextBook: [^\n]*\n)", ''); info = once(info, r"(?<=export const BOOK = \{\n)", f"  id: '{book}', // 和目錄 books.js、網址用同一個代號\n"); info = once(info, r'封面經文、[^\n]*入口', '封面經文'); write('js/book.js', info)
shutil.copy('/home/claude/bible/shared/volumes.js', folder + 'js/volumes.js'); shutil.copy('/home/claude/bible/shared/volumes.woff2', folder + 'fonts/volumes.woff2')
# 公開版的檔案網址帶版本記號，改過的要換新的
stamp = lambda name: hashlib.sha256(open(folder + name, 'rb').read()).hexdigest()[:8]
if '?v=' in page:
    if './js/book.js' in page: page = once(page, r'"\./js/book\.js":"[^"]*"', f'"./js/book.js":"./js/book.js?v={stamp("js/book.js")}"')
    page = once(page, r'src="js/main\.js\?v=\w+"', f'src="js/main.js?v={stamp("js/main.js")}"'); page = once(page, r'"\./js/main\.js":"[^"]*"', f'"./js/main.js":"./js/main.js?v={stamp("js/main.js")}"', './js/main.js"' in page)
    page = once(page, r'(?="\./js/world\.js":)', f'"./js/volumes.js":"./js/volumes.js?v={stamp("js/volumes.js")}",')
write('index.html', page); print('接好了', book)
