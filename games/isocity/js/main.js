
const $ = _ => document.querySelector(_)

const $c = _ => document.createElement(_)

let canvas, bg, fg, cf, ntiles, tileWidth, tileHeight, texWidth,
	texHeight, map, tools, tool, activeTool, isPlacing, previousState

/* texture from https://opengameart.org/content/isometric-landscape */
const texture = new Image()
texture.src = "textures/01_130x66_130x230.png"
texture.onload = _ => init()

const init = () => {

	tool = [0, 0]

	map = [
		[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
		[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
		[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
		[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
		[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
		[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
		[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]
	]

	canvas = $("#bg")
	canvas.width = 910
	canvas.height = 666
	w = 910
	h = 462
	texWidth = 12
	texHeight = 6
	bg = canvas.getContext("2d")
	ntiles = 7
	tileWidth = 128
	tileHeight = 64
	bg.translate(w / 2, tileHeight * 2)

	loadHashState(document.location.hash.substring(1))
	drawMap()

	fg = $('#fg')
	fg.width = canvas.width
	fg.height = canvas.height
	cf = fg.getContext('2d')
	cf.translate(w / 2, tileHeight * 2)
	fg.addEventListener('mousemove', viz)
	fg.addEventListener('contextmenu', e => e.preventDefault())
	fg.addEventListener('mouseup', unclick)
	fg.addEventListener('mousedown', click)
	fg.addEventListener('pointerdown', click)
	fg.addEventListener('pointerup', click)

	// 画布内部分辨率固定 910x666，窄屏只改 CSS 尺寸等比缩放；
	// 点击坐标已按矩形比例反算，所以缩放不影响拾取精度
	const stage = $('#stage')
	const fit = () => {
		if (!stage) return
		const box = stage.parentElement
		const sw = (box.clientWidth - 20) / 910
		const sh = (box.clientHeight - 20) / 666
		const k = Math.min(1, sw, sh)
		stage.style.width = `${Math.round(910 * k)}px`
		stage.style.height = `${Math.round(666 * k)}px`
	}
	window.addEventListener('resize', fit)
	fit()

	tools = $('#tools')

	let toolCount = 0
	for (let i = 0; i < texHeight; i++) {
		for (let j = 0; j < texWidth; j++) {
			const div = $c('div');
			div.id = `tool_${toolCount++}`
			div.style.display = "block"
			// 原版每格 130x230（图块本身只占上面 150px），一屏只放得下三格。
			// 统一缩到 0.62 并按比例重算背景尺寸/偏移，一屏能看到十几格。
			const S = 0.5
			div.style.width = `${130 * S}px`
			div.style.height = `${150 * S}px`
			div.style.backgroundSize = `${1560 * S}px ${1380 * S}px`
			div.style.backgroundPosition = `-${j * 130 * S}px -${i * 230 * S}px`
			div.addEventListener('click', e => {
				tool = [i, j]
				if (activeTool)
					$(`#${activeTool}`).classList.remove('selected')
				activeTool = e.target.id
				$(`#${activeTool}`).classList.add('selected')
			})
			tools.appendChild(div)
		}
	}

}

// From https://stackoverflow.com/a/36046727
const ToBase64 = u8 => {
	return btoa(String.fromCharCode.apply(null, u8))
}

const FromBase64 = str => {
	return atob(str).split('').map(c => c.charCodeAt(0))
}

const updateHashState = () => {
	let c = 0
	const u8 = new Uint8Array(ntiles * ntiles)
	for (let i = 0; i < ntiles; i++) {
		for (let j = 0; j < ntiles; j++) {
			u8[c++] = map[i][j][0] * texWidth + map[i][j][1]
		}
	}
	const state = ToBase64(u8)
	if (!previousState || previousState != state) {
		history.pushState(undefined, undefined, `#${state}`)
		previousState = state
	}
}

window.addEventListener('popstate', function () {
	loadHashState(document.location.hash.substring(1))
	drawMap()
})

const loadHashState = state => {
	const u8 = FromBase64(state)
	let c = 0
	for (let i = 0; i < ntiles; i++) {
		for (let j = 0; j < ntiles; j++) {
			const t = u8[c++] || 0
			const x = Math.trunc(t / texWidth)
			const y = Math.trunc(t % texWidth)
			map[i][j] = [x, y]
		}
	}
}

const click = e => {
	const pos = getPosition(e)
	if (pos.x >= 0 && pos.x < ntiles && pos.y >= 0 && pos.y < ntiles) {
		map[pos.x][pos.y][0] = (e.which === 3) ? 0 : tool[0]
		map[pos.x][pos.y][1] = (e.which === 3) ? 0 : tool[1]
		isPlacing = true
		drawMap()
		cf.clearRect(-w, -h, w * 2, h * 2)
	}
	updateHashState();
	document.getElementById('hint')?.classList.add('gone');
}

const unclick = () => {
	if (isPlacing)
		isPlacing = false
}

const drawMap = () => {
	bg.clearRect(-w, -h, w * 2, h * 2)
	for (let i = 0; i < ntiles; i++) {
		for (let j = 0; j < ntiles; j++) {
			drawImageTile(bg, i, j, map[i][j][0], map[i][j][1])
		}
	}
}

const drawTile = (c, x, y, color) => {
	c.save()
	c.translate((y - x) * tileWidth / 2, (x + y) * tileHeight / 2)
	c.beginPath()
	c.moveTo(0, 0)
	c.lineTo(tileWidth / 2, tileHeight / 2)
	c.lineTo(0, tileHeight)
	c.lineTo(-tileWidth / 2, tileHeight / 2)
	c.closePath()
	c.fillStyle = color
	c.fill()
	c.restore()
}

const drawImageTile = (c, x, y, i, j) => {
	c.save()
	c.translate((y - x) * tileWidth / 2, (x + y) * tileHeight / 2)
	j *= 130
	i *= 230
	c.drawImage(texture, j, i, 130, 230, -65, -130, 130, 230)
	c.restore()
}

const getPosition = e => {
	// 用元素矩形换算，兼容 CSS 缩放与触屏（原版只认 offsetX，手机上永远点不动）
	const r = fg.getBoundingClientRect()
	const px = (e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX) || 0) - r.left
	const py = (e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0].clientY) || 0) - r.top
	const sx = px * (fg.width / r.width)
	const sy = py * (fg.height / r.height)
	const _y = (sy - tileHeight * 2) / tileHeight
	const _x = sx / tileWidth - ntiles / 2
	x = Math.floor(_y - _x)
	y = Math.floor(_x + _y)
	return { x, y }
}

const viz = (e) => {
	if (isPlacing)
		click(e)
	const pos = getPosition(e)
	cf.clearRect(-w, -h, w * 2, h * 2)
	if (pos.x >= 0 && pos.x < ntiles && pos.y >= 0 && pos.y < ntiles)
		drawTile(cf, pos.x, pos.y, 'rgba(0,0,0,0.2)')
}
