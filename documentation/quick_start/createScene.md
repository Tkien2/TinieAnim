# Quick Start
## Create a scene
```javascript
import * as TinieAnim from "tinieanim"
// import * as TinieAnim from "./node_modules/tinieanim/index.js"

// Create canvas element
const canvas = TinieAnim.createScreen(500,400)
// canvas.element: HTMLCanvasElement
// canvas.ctx: CanvasRenderingContext2D

// Create a new Scene
const scene = new TinieAnim.Scene(canvas.element)
scene.setBackgroundColor(TinieAnim.COLORS.Void)
```
### `createScreen()`
Create a canvas element inside the document. This will return the canvas element (`createScreen().element`) and canvas 2D context (`createScreen().ctx`)
|Parameter|Type|Description|
|-|-|-|
|`width`|`number`|Canvas width|
|`height`|`number`|Canvas height|
|`parent`|`HTMLElement`|The DOM element that will contain the canvas.|
|`position`|`string`|The position where the canvas will be inserted relative to the parent element. (`beforeend`, `beforebegin`, `afterend`, `afterbegin`)|