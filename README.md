# TinieAnim
A JavaScript mathematical animation library

![NPM Version](https://img.shields.io/npm/v/tinieanim?style=for-the-badge&color=blue)

![NPM Downloads](https://img.shields.io/npm/d18m/tinieanim?style=flat-square&logo=npm)

![license](https://img.shields.io/badge/license-MIT-blue)
![status](https://img.shields.io/badge/status-WIP-green)

# Important
This library is currently **unstable**.

**Not recommended** for production use.

Documentation is not completed.

# Major Update
## API Changes
|v0.4.3-alpha|v0.5.0-alpha|Reason
|------|---|-|
|`new Render()`|`new Scene()`|	Improved code readability|
|`await render.wait(ms)`|`await render.wait(s)`|	Standardized time units across the library|
## New Features
- **Polygon** is now added. Example:
```javascript
const p = new Polygon({
    x: 30, y: 100,
    vectorsArray: [
        new TinieAnim.Vector2(20, 20),
        new TinieAnim.Vector2(40, -40),
        new TinieAnim.Vector2(-30, 0)
    ]
})
```
- **IntelliSense** is now available.

# Quick Tutorial
## Install
```
npm i tinieanim
```
# Quick Start
## Create a scene
```javascript
import * as TinieAnim from "./node_modules/tinieanim/index.js"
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

### `Scene()`
Contains entities that will be rendered.
|Parameter|Type|Description|
|-|-|-|
|`canvas`|`HTMLElement`|Canvas element|

|Method|Return|Description|
|-|-|-|
|`getEntities()`|`Entity[]`|Returns all entities in the scene|
|`addEntities()`|-|Adds multiple entities to the scene|
|`removeEntities()`|-|Removes multiple entities from the scene|
|`render()`|-|Renders a single frame|
|`play()`|-|Continuously renders frames at up to 60 FPS|
|`pause()`|-|Stops rendering|
|`clear()`|-|Clears the entire canvas, including entities and background. **Does not** remove entities from `Scene`|
|`setBackgroundColor(color)`|-|Sets background color. Yes, just the background color|
|`addUpdater()`|-|Adds an updater. The function is executed every frame. The function can recieve `dt`. Example: `addUpdater((dt)=>{console.log(dt)})`|
|`disableUpdater()`|-|Disables an updater but does not remove it|
|`enableUpdater()`|-|Enables an updater|
|`removeUpdater(updateFunction)`|-|Remove an updater entirely|
|`await wait()`|-|Waits for `s` seconds before executing something.|
|`moveTo()`|-|Moves an entity to the specified coordinates|
|`shift()`|-|Shifts an entity by a vector|
|`setScale()`|-|Scales an entity by a factor `scale`|
|`rotate()`|-|Rotates an entity by a angle (rad)|
|`transform()`|-|Transforms an entity by multiplying a matrix by that entity. `Arc` and `Circle` are not supported yet!|
|`setStartAndEndPoint()`|-|Sets start point and end point for `Line` and `Arrow` only|
|`copy()`|`Scene`|Returns a copy of the current `Scene` instance|
## Create a shape
### `Entity()`
Oh, that's something.

|Parameter|Type|Description|
|-|-|-|
|`x`|`number`|The x coordinate of an entity|
|`y`|`number`|The y coordinate of an entity|
### `Shape()`
**Extends from `Entity()`**

Usually can be described by a vector or more. Wait, what about `Circle()`?
|Parameter|Type|Description|
|-|-|-|
|`color`|`string`|The fill color of the shape|
|`strokeColor`|`string`|The color of the shape's outline|
|`strokeWidth`|`number`|The width of the shape's outline, in pixels|
### `Line()`
**Extends from `Shape()`**

One of the most elegant shapes, straight from A to B!

|Parameter|Type|Description|
|-|-|-|
|`start`|`Coordinates2`|The coordinates of the starting point|
|`end`|`Coordinates2`|The coordinates of the starting point|

### `Arrow()`
**Extends from `Line()`**

Less boring line?

|Parameter|Type|Description|
|-|-|-|
|`arrowTipScale`|`number`|The scale of the arrow tip|