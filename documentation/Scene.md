### `Scene()`
Contains entities that will be rendered.
|Parameter|Type|Description|
|-|-|-|
|`canvas`|`HTMLElement`|Canvas element|

|Function|Return|Description|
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
|`removeUpdater(updateFunction)`|-|Removes an updater entirely|
|`await wait()`|-|Waits for `s` seconds before executing something.|
|`moveTo()`|-|Moves an entity to the specified coordinates|
|`shift()`|-|Shifts an entity by a vector|
|`setScale()`|-|Scales an entity by a factor `scale`|
|`rotate()`|-|Rotates an entity by an angle (rad)|
|`transform()`|-|Transforms an entity by multiplying a matrix by that entity. `Arc` and `Circle` are not supported yet!|
|`setStartAndEndPoint()`|-|Sets start point and end point for `Line` and `Arrow` only|
|`copy()`|`Scene`|**Unstable**|