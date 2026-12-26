# Changelog

## [v0.9.2-alpha] - 2026-12-26
## Patch Update
### Fixed
- **Graph**
    - Fixed plot color rendering.
    - Fixed tick mark color rendering.
- **Entity**, **Group**: Fixed an issue where entities could not be removed from a group due to an error.

## [v0.9.1-alpha] - 2026-12-25
## Emergency patch update
### Removed
- Removed uneccessary `console.log()`
## [v0.9.0-alpha] - 2026-12-25
### Minor update
### Added
- **Entity**
    - Added `rotation` property when initializing
- **Texture**
    ```javascript
    const T = new Texture("myImage.jpg")
    ```
- **Sprite**
    ```javascript
    const P = new Sprite({
        width: 200,
        height: 150
    })
    await P.loadTexture(T)
    ```
### Changed
|Class|Old|New|Description|
|-|-|-|-|
|Entity|`moveTo(coords)`|`moveTo(x,y)`|If you want to use `Coordinates2`, you can use `entity.coordinates = new Coordinates2(0,0)`.|
|Scene|`setScale()`|`scale()`|Improves readability|
|Line|`color`|`strokeColor`|Improves readability|
- **Scene**
    - Can be played without calling `render()` first
### Fixed
- **Entity**
    - Fixed a scaling bug
## [v0.8.0-alpha] - 2026-12-24
- Fixed `copy()` method
### Breaking changes

The old methods have been removed. Update any code that calls them:

| Class | Old | New |
|---|---|---|
| Entity | `scale()`, `getScale()` | `scale` |
| Entity | `rotate()`, `getRotationAngle()` | `rotation` |
| Entity | `getCoordinates2()`, `setCoordinates2(c)` | `coordinates`, `setCoordinates(x,y)` |
| Shape | `transform()`, `getTransformationMatrix()` | `matrix` |
| Shape | `getVectors()`, `setVectors(v)` | `vectors` |
| Shape | `getOriginalVectors()`, `setOriginalVectors()` | `originalVectors` |
| Line | `getStartPoint()`, `getEndPoint()` | `start`, `end` |
| Line | `getAngle()` | `angle` (read-only) |
| Group | `getCoordinates2()`, `setCoordinates2(c)` | `coordinates` |
| Group | `getEntities()` | `entities` (read-only) |
| Graph | `setFunction()` | `function` |
| Graph | `setNiceStep()` | `stepDensity` |
| Matrix | `setMatrix()` | `matrix` |
| Matrix | `getMatrix()` | `matrix` |
| Vector2 | `getLength()` | `length` (read-only) |
| Scene | `getEntities()` | `entities` (read-only) |
| Scene | `setScale()` | `scale()` |
### Added
- **Polygon**:
    - Supports both `Array` and `Vector2`.
        ```javascript
        const p = new Polygon({
            vectorsArray: [
                [10,20],
                [30, 40],
                new Vector2(29, 20),
                [-10, -20]
            ]
        })
        ```
- **Shape**:
    - Added `translateOrigin()`: Translates the polygon's local origin by the specified offset vector. 
- **Graph**: Improved performance
### Fixed

- `Arc.resize()` did not change the drawn shape.
- Crash when recalculating vectors after `reshape()` reduced the number of vertices.

### Known issues

- `copy()` does not copy private fields, so copies of `Line`, `Polygon`, `Circle` and others lose data.