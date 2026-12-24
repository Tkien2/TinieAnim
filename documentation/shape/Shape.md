### `Shape()`
**Extends from `Entity()`**

Typically defined as the vectors from the center to the vertices. Wait, what about `Circle()`?
|Parameter|Type|Description|
|-|-|-|
|`color`|`string`|The fill color of the shape|
|`strokeColor`|`string`|The color of the shape's outline|
|`strokeWidth`|`number`|The width of the shape's outline, in pixels|

|Method|Return|Description|
|-|-|-|
|`getTransformationMatrix()`|`Matrix`|Gets transformation matrix|
|`getOriginalVectors()`|`Vector2[]`|Gets the original vectors that define a shape|
|`getVectors()`|`Vector2[]`|Gets the vectors that define a shape after transformations|
|`resetVectors()`|-|Resets current vectors to original vectors that define a shape|
|`transform()`|-|Transforms vectors by a matrix|
|`translateOrigin()`|-|Translates the shape's local origin by the specified offset vector. The polygon's vertices are adjusted accordingly while preserving their relative positions|
|**Not intended for public use**|
|`updateVectors()`|-|Updates vectors after a transformations. Called automatically by all transformation methods, **manual invocation is unnecessary.**|
|`setOriginalVectors()`|-|Manually sets the original vectors that define a shape. **Not intended for direct use**|
|`setVectors()`|-|Manually sets the vectors that define a shape after transformations. **Not intended for direct use**|