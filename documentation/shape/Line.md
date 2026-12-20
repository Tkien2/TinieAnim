### `Line()`
**Extends from `Shape()`**

One of the most elegant shapes, straight from A to B!

|Parameter|Type|Description|
|-|-|-|
|`start`|`Coordinates2`|The coordinates of the starting point.|
|`end`|`Coordinates2`|The coordinates of the starting point.|

|Method|Return|Description|
|-|-|-|
|`getAngle()`|`number`|Returns the angle between the line segment and the screen's positive X-axis, in radians. The value ranges from `0` to `Math.PI / 2`.|
|`getCoordinates2()`|`Coordinates2`|Returns the coordinates of the line segment's starting point.|
|`getStartPoint()`|`Coordinates2`|Returns the coordinates of the line segment's starting point (same as `getCoordinates2()`).|
|`getEndPoint()`|`Coordinates2`|Returns the coordinates of the line segment's ending point.|
|`setStartAndEndPoint()`|-|Sets the starting and ending points of the line segment.|
|`moveTo()`|-|Moves the starting point of the line segment to the specified coordinates.|
|`shift(vector)`|-|Translates the entire line segment by the specified vector.|
