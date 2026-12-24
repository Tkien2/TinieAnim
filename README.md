# TinieAnim
A JavaScript mathematical animation library

![NPM Version](https://img.shields.io/npm/v/tinieanim?style=for-the-badge&color=blue)

![NPM Downloads](https://img.shields.io/npm/d18m/tinieanim?style=flat-square&logo=npm)

![license](https://img.shields.io/badge/license-MIT-blue)
![status](https://img.shields.io/badge/status-WIP-green)

# Important
This library is currently **unstable**.

**Not recommended** for production use.

Documentation is uncompleted.

# MAJOR Updates
|v0.7.0-alpha|v0.8.0-alpha|Reason|
|-|-|-|
|methods|getters and setters|I did not know Javascript has getter and setter. See full [changelog](./CHANGELOG.md) for more information. Sorry for the sudden changes!|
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
# Introduction
A solo project by TKien2.

I didn't create this library for any grand purpose. I was simply bored and wanted to build something of my own, something that I could share with others.

I'm developing this library mostly on my own, using AI only to brainstorm ideas and review my code. That's why progress might be slow.

Thanks for stopping by. I hope you have fun!

# Install
```
npm i tinieanim
```
# Update
```
npm install tinieanim@latest
```

# Documentation (v0.7.0-alpha)
- [Quick start](./documentation/quick_start/createScene.md)
- [Scene](./documentation/Scene.md)
- Shapes
    - [Entity](./documentation/shape/Entity.md)
    - [Shape](./documentation/shape/Shape.md)
    - [Line](./documentation/shape/Line.md)
    - [Arrow](./documentation/shape/Arrow.md)
    - [Polygon](./documentation/shape/Polygon.md)