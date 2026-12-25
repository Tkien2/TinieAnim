import * as constants from "./constants.js"
import { 
    Coordinates2, 
    Matrix, 
    Vector2, 
    getTangent, 
    getNiceStep,
    toScientificNotation
} from "./math.js"
/*
Trong trường hợp bản thân đọc lại code và đếch hiểu gì:
- Các class thuộc đoạn thẳng, đa giác đều có các điểm được xác định bởi các vector.
- Xoay, thu phóng đều được thực hiện thông qua việc nhân ma trận với vector
- Render chỉ render các vector được biến đổi, giá trị vector gốc được giữ lại
*/
const rotationMatrix = new Matrix([[],[]])
function getRotationMatrix(angle){
    rotationMatrix.matrix = [
        [Math.cos(angle), - Math.sin(angle)],
        [Math.sin(angle), Math.cos(angle)]
    ]
    return rotationMatrix
}
class Entity {
    #x; #y
    #rotationAngle
    #scale = 1
    #group
    /**
     * 
     * @param {{
     * x?: number,
     * y?: number,
     * rotation?: number
     * }} properties 
     */
    constructor(properties = {}){
        this.#x = properties.x ?? 0
        this.#y = properties.y ?? 0
        this.entityName = properties.entityName ?? "TinieEntity"
        this.id = -1
        this.#rotationAngle = properties.rotation ?? 0
        this.#group = null
        this.#scale = properties.scale ?? 1
    }
    getProperties(){
        return {
            x: this.x,
            y: this.y,
            rotation: this.rotation,
            scale: this.scale 
        }
    }
    copy(){
        return new this.constructor(this.getProperties())
    }
    get x(){
        return this.#x
    }
    set x(value){
        this.#x = value
        this._group?._markDirty()
    }
    get y(){
        return this.#y
    }
    set y(value){
        this.#y = value
        this._group?._markDirty()
    }
    get scale(){
        return this.#scale
    }
    set scale(k){
        if (Number.isFinite(k)){
            this.#scale = k
            this.updateVectors()
        } else{
            console.log("Scale must be a finite number", k);
        }
    }
    get rotation(){
        return this.#rotationAngle
    }
    set rotation(rad){
        if(typeof rad === 'number' && Number.isFinite(rad)){
            this.#rotationAngle = rad
            this.updateVectors()
        }else{
            console.error("Angle of rotation must be a number")
            return
        }
    }
    set _group(group){
        if(group.constructor.name == "Group"){
            this.#group = group
        }
    }
    get _group(){
        return this.#group
    }
    updateVectors(rad){
        
    }
    get coordinates(){
        return new Coordinates2(this.x, this.y)
    }
    set coordinates(coords){
        if(Number.isFinite(coords.x) && Number.isFinite(coords.y)){
            this.x = coords.x
            this.y = coords.y
        } else{
            console.error("Invalid coordinates:", coords)
            return
        }
    }
    setCoordinates(x, y){
        if(Number.isFinite(x) && Number.isFinite(y)){
            this.x = x
            this.y = y
        } else{
            console.error("Invalid coordinates:", `Coordinates2(${x},${y})`)
            return
        }
    }
    shift(vector){
        this.x += vector.x
        this.y += vector.y
    }
    moveTo(x, y){
        this.coordinates = new Coordinates2(x, y)
    }
    draw(){
        console.error("This Entity does not have draw function")
        return
    }
    get id(){
        return this._id
    }
    /**
     * Dead code
     */
    set id(id){
        if(typeof(id) == "number"){
            if(id >=-1){
                this._id = id
            } else{
                console.error("Id must be greater than or equal to -1")
                return
            }
        } else{
            console.error("Id must be a number")
            return
        }
    }
}
export class Texture {
    #img
    /**
     * @param {URL} src 
     */
    constructor(src){
        this.#img = new Image
        this.loaded = new Promise((resolve, reject)=>{
            this.#img.onload = ()=>{resolve()}
            this.#img.onerror = ()=>{reject(new Error("Failed to load texture"))}
        })
        this.#img.src = src
    }
    set texture(src){
        if(typeof src == 'string'){
            this.#img.src = src
        }
    }
    get texture(){
        return this.#img
    }
}
export class Sprite extends Entity {
    #width; #height; #texture; #isYFlipped
    #renderedWidth; #renderedHeight
    #frame
    #isLoaded
    #ratio // w/h
    /**
     * @param {ConstructorParameters<typeof Entity>[0] &{
     * width?: number | null | "auto",
     * height?: number | null | "auto",
     * isYFlipped?: boolean,
     * texture?: Texture
     * }} properties 
     */
    constructor(properties = {}){
        super(properties)
        this.#width = properties.width
        this.#height = properties.height
        this.#isYFlipped = properties.isYFlipped ?? true
        this.#renderedWidth = this.#width*this.scale
        this.#renderedHeight = this.#height*this.scale
        if(properties.texture){
            this.loadTexture(properties.texture)
        }
    }
    getProperties(){
        return {
            ...super.getProperties(),
            width: this.width,
            height: this.height,
            isYFlipped: this.isYFlipped,
            texture: this.Texture
        }
    }
    get ratio(){
        return this.#ratio ?? 0
    }
    /**
     * @param {{
     * x?: number,
     * y?: number,
     * width?: number,
     * height?: number
     * }} object 
     */
    set frame(object){
        if(!this.#isLoaded){
            throw new Error("Texture is not loaded yet")
        }
        for(const p in object){
            if(!Number.isFinite(object[p]) || object[p] < 0){
                throw new TypeError
                (`Invalid value, must be finite and not negative numbers:\nobject: {\n    ${p}: ${object[p]},\n}`)
            }
        }
        this.#frame = {
            x: object?.x ?? 0,
            y: object?.y ?? 0,
            width: object?.width ?? this.Texture.texture.naturalWidth,
            height: object?.height ?? this.Texture.texture.naturalHeight
        }

    }
    get frame(){
        if(!this.#isLoaded){
            throw new Error("Texture is not loaded yet")
        }
        return this.#frame
    }
    set width(w){
        if(Number.isFinite(w)){
            this.#width = w
            this.#autoSize()
        } else{
            console.error("Width must be a finite number: ", w)
            return
        }
    }
    get width(){
        return this.#width
    }
    set height(h){
        if(Number.isFinite(h)){
            this.#height = h
            this.#autoSize()
        } else{
            console.error("height must be a finite number: ", h)
            return
        }
    }
    get height(){
        return this.#height
    }
    get Texture(){
        return this.#texture
    }
    set Texture(t){
        if(t.constructor.name == "Texture"){
            this.#texture = t
        }
    }
    get isYFlipped(){
        return this.#isYFlipped
    }
    set isYFlipped(boolean){
        if(boolean){
            this.#isYFlipped = true
        } else{
            this.#isYFlipped = false
        }
    }
    #autoSize(){
        if(!(Number.isFinite(this.width) && Number.isFinite(this.height))){
            if((!this.width || this.width == "auto") && Number.isFinite(this.height)){
                this.width = this.height*this.ratio
                return true
            } else if((!this.height || this.height == "auto") && Number.isFinite(this.width)){
                this.height = this.width/this.ratio
                return true
            } else if((!this.width || this.width == "auto") && (!this.height || this.height == "auto")){
                this.width = this.Texture.texture.naturalWidth
                this.height = this.Texture.texture.naturalHeight
                return true
            }
        }
        return false
    }
    async loadTexture(texture){
        if(texture.constructor.name == "Texture"){
            const isLoaded = await texture.loaded
            .then(()=>{
                this.#isLoaded = true
                return true
            })
            .catch(()=>{
                this.#isLoaded = false
                return false
            })
            if(isLoaded){
                this.Texture = texture
                this.frame = {}
                this.#ratio = this.Texture.texture.naturalWidth/this.Texture.texture.naturalHeight
                if(!this.#autoSize()){
                    this.width = this.width
                    this.height = this.height
                }
            }
        } else{
            throw TypeError(`Can not load this texture: loadTexture(${texture})`)
        }
    }
    resize(width, height){
        if(Number.isFinite(width) && Number.isFinite(height)){
            this.width = width
            this.height = height
            this.#autoSize()
        } else{
            console.error("Width and height must be finite numbers: ", width, height)
            return
        }
    }
    draw(ctx){
        this.#renderedHeight = this.height*this.scale
        this.#renderedWidth = this.width*this.scale
        if(this.#isLoaded){
            if(this.isYFlipped){
                ctx.translate(this.x, this.y)
                ctx.rotate(this.rotation)
                ctx.scale(1, -1)
                ctx.drawImage(
                    this.Texture.texture,
                    this.frame.x, this.frame.y, this.frame.width, this.frame.height,
                    - this.#renderedWidth/2,
                    - this.#renderedHeight/2,
                    this.#renderedWidth,
                    this.#renderedHeight
                )
            } else{
                ctx.translate(this.x, this.y)
                ctx.rotate(this.rotation)
                ctx.drawImage(
                    this.Texture.texture,
                    - this.#renderedWidth/2,
                    - this.#renderedHeight/2,
                    this.#renderedWidth,
                    this.#renderedHeight
                )
            }
        }
    }
}
/**
 * @typedef {Object} ShapeProperties
 * @property {string} [color]
 * @property {string} [strokeColor]
 * @property {number} [strokeWidth]
 */
class Shape extends Entity{
    #vectors = []
    #scaleMatrix
    #customMatrix = new Matrix([[1,0],[0,1]])
    #originalVectors
    /**
     * @param {ConstructorParameters<typeof Entity>[0] & ShapeProperties} properties
     */
    constructor(properties = {}){
        super(properties)
        this.color = properties.color ?? constants.COLORS.Blue
        this.strokeColor = properties.strokeColor ?? null
        this.strokeWidth = properties.strokeWidth ?? 2
        this.#scaleMatrix = new Matrix([[this.scale,0],[0,this.scale]])
    }
    getProperties(){
        return {
            ...super.getProperties(),
            color: this.color,
            strokeColor: this.strokeColor,
            strokeWidth: this.strokeWidth,
        }
    }
    get matrix(){
        return this.#customMatrix
    }
    set matrix(matrix){
        if(matrix.isValid() && matrix.matrix.length == 2){
            this.#customMatrix = matrix
            this.updateVectors()
        } else{
            console.error("Matrix is invalid", matrix)
            return
        }
    }
    #arrayToVector(array){
        if(array && array.constructor.name == 'Vector2'){
            return array
        }
        if(array.length == 2){
            for(const i of array){
                if(!Number.isFinite(i)){
                    console.error("This array must contain finite numbers\n", array)
                    return
                }
            }
            return new Vector2(array[0], array[1])
        } else{
            console.error("Expected length: 2\n", array)
            return
        }
    }
    #getVectorsArray(array){
        return array.map((x)=>{
            if(Array.isArray(x)){
                return this.#arrayToVector(x)
            } else if(x && x.constructor.name == "Vector2"){
                return x
            } else{
                console.error("Vector array must contain Vector2\n", array)
                return
            }
        })
    }
    get originalVectors(){
        return this.#originalVectors
    }
    set originalVectors(vectorsArray){
        if(!vectorsArray){
            this.#originalVectors = []
            console.warn(`${this.constructor.name}:`,"Can not get vectors array")
        } else{
            this.#originalVectors = this.#getVectorsArray(vectorsArray)
        }
        this.updateVectors()
    }
    translateOrigin(vector){
        vector = this.#arrayToVector(vector)
        this.#originalVectors = this.#originalVectors.map((x)=>{
            return x.subtract(vector)
        })
        this.updateVectors()
    }
    get vectors(){
        return this.#vectors
    }
    set vectors(vectorsArray){
        this.#vectors = this.#getVectorsArray(vectorsArray)
    }
    resetVectors(){
        this.#vectors = this.#originalVectors
    }
    updateVectors(){
        this.#scaleMatrix.matrix = [[this.scale,0],[0,this.scale]]
        const ogVectorLength = this.#originalVectors.length
        if(this.#vectors.length !== ogVectorLength){
            this.#vectors = []
            for(let i = 0; i < ogVectorLength; i++){
                this.#vectors.push(new Vector2(0,0))
            }
        }
        
        // TODO: FIX VECTOR
        const matrix = getRotationMatrix(this.rotation).multiply(this.#customMatrix.multiply(this.#scaleMatrix))
        for(let i = 0; i < this.#vectors.length; i++){
            let vector = this.#originalVectors[i].toMatrix()
            vector = matrix.multiply(vector)
            vector = new Vector2(vector.matrix[0][0], vector.matrix[1][0])
            
            this.#vectors[i] = vector
        }
    }
}
export class Line extends Shape{
    #start
    #end
    /**
     * @param {ConstructorParameters<typeof Shape>[0] &{
     *   start?: Coordinates2,
     *   end?: Coordinates2,
     *   color?: string
     * }} properties
     */
    constructor(properties = {}){
        super(properties)
        this.#start = properties.start ?? new Coordinates2(0,0)
        this.#end = properties.end ?? new Coordinates2(10,10)
        this.color = null
        this.strokeColor = properties.strokeColor ?? constants.COLORS.Yellow
        this.#updateLine()
    }
    getProperties(){
        return {
            ...super.getProperties(),
            start: this.start,
            end: this.end,
            strokeColor: this.strokeColor,
        }
    }
    #updateLine(){
        this.originalVectors = [
            this.#end.subtract(this.#start)
        ]
    }
    get angle(){
        return Math.atan2(this.vectors[0].y, this.vectors[0].x)
    }
    get start(){
        return this.#start
    }
    set start(coords){
        this.#start = coords
        this.#updateLine()
    }
    get end(){
        return this.#end
    }
    set end(coords){
        this.#end = coords
        this.#updateLine()
    }
    setStartAndEndPoint(start, end){
        if(start.constructor.name == 'Coordinates2' && end.constructor.name == 'Coordinates2'){
            this.start = start
            this.end = end
            console.log(start, end);
            
            this.#updateLine()
        } else{
            console.error("Coordinates are invalid:\n", "Start:", start,"\n","End: ", end)
            return
        }
    }
    moveTo(x, y){
        if(Number.isFinite(x) && Number.isFinite(y)){
            const v = this.end.subtract(this.start)
            this.start = new Coordinates2(x, y)
            this.end = this.start.shift(v)
        }
    }
    shift(vector){
        if(vector.constructor.name == "Vector2"){
            this.moveTo(this.start.x + vector.x, this.start.y + vector.y)
        } else{
            throw TypeError("'vector' must be a vector", vector)
        }
    }
    get coordinates(){
        return this.start
    }
    set coordinates(coords){
        this.moveTo(coords.x, coords.y)
    }
    draw(ctx){
        ctx.beginPath();
        if(this.strokeColor !== null){
            ctx.strokeStyle = this.strokeColor;
        }
        ctx.lineWidth = this.strokeWidth;
        ctx.moveTo(this.start.x, this.start.y);
        ctx.lineTo(this.vectors[0].x + this.start.x, this.vectors[0].y + this.start.y);
        ctx.stroke()
    }
}
export class Arrow extends Line{
    #arrowTipVector
    #renderedArrowTipVector
    /**
     * 
     * @param {ConstructorParameters<typeof Line>[0] &{
     * arrowTipScale?: number
     * }} properties 
     */
    constructor(properties = {}){
        super(properties)
        this.arrowTipScale = properties.arrowTipScale ?? 1
        this.#arrowTipVector = [
            new Vector2(-5*this.arrowTipScale, -5*this.arrowTipScale),
            new Vector2(-5*this.arrowTipScale, 5*this.arrowTipScale)
        ]
        this.#renderedArrowTipVector = [
            new Vector2(-5*this.arrowTipScale, -5*this.arrowTipScale),
            new Vector2(-5*this.arrowTipScale, 5*this.arrowTipScale)
        ]
    }
    getProperties(){
        return {
            ...super.getProperties(),
            arrowTipScale: this.arrowTipScale,
        }
    }
    draw(ctx){
        ctx.beginPath();
        if(this.strokeColor !== null){
            ctx.strokeStyle = this.strokeColor;
        }
        ctx.lineWidth = this.strokeWidth;
        const end = {
            x: this.vectors[0].x + this.start.x, 
            y: this.vectors[0].y + this.start.y
        }
        ctx.moveTo(this.start.x, this.start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke()
        if(this.vectors[0].length !== 0){
            this.drawTip(ctx, end)
        }
    }
    drawTip(ctx, end){
        // Arrow tip
        const angle = this.angle
        const offset = {
            x: Math.cos(angle + Math.PI/4)*(this.strokeWidth/2),
            y: Math.sin(angle + Math.PI/4)*(this.strokeWidth/2)
        }
        ctx.moveTo(end.x + offset.x, end.y + offset.y)
        this.rotateArrowTip(angle)
        ctx.lineTo(end.x + this.#renderedArrowTipVector[0].x, end.y + this.#renderedArrowTipVector[0].y)
        ctx.moveTo(end.x, end.y)
        ctx.lineTo(end.x + this.#renderedArrowTipVector[1].x, end.y + this.#renderedArrowTipVector[1].y)
        ctx.stroke()
    }
    rotateArrowTip(rad){
        for(let i = 0; i < this.#renderedArrowTipVector.length; i ++){
            let vector = getRotationMatrix(rad).multiply(this.#arrowTipVector[i].toMatrix())
            this.#renderedArrowTipVector[i].setVector(vector.matrix[0][0], vector.matrix[1][0])
        }
    }
}
export class Polygon extends Shape{
    /**
     * @param {ConstructorParameters<typeof Shape>[0] & {
     * vectorsArray?: Vector2[]
     * }} properties 
     */
    constructor(properties = {}){
        super(properties)
        this.originalVectors = properties.vectorsArray
    }
    getProperties(){
        return {
            ...super.getProperties(),
            vectorsArray: this.originalVectors,
        }
    }
    reshape(vectorsArray){
        if(Array.isArray(vectorsArray)){
            this.originalVectors = vectorsArray
        } else{
            throw new TypeError("vectorArray must be an array: ", vectorsArray)
        }
    }
    draw(ctx){
        try{
            ctx.beginPath()
            ctx.lineWidth = this.strokeWidth;
            const vectors = this.vectors
            for(let i = 0; i < vectors.length; i++){
                if(i == 0){
                    ctx.moveTo(vectors[i].x + this.x, vectors[i].y + this.y)
                }else if(i == vectors.length - 1){
                    ctx.lineTo(vectors[i].x + this.x, vectors[i].y + this.y)
                }else{
                    ctx.lineTo(vectors[i].x + this.x, vectors[i].y + this.y)
                }
            }
            if(this.color !== null){
                ctx.fillStyle = this.color
                ctx.fill()
            }
            ctx.closePath()
            if(this.strokeColor !== null){
                ctx.strokeStyle = this.strokeColor;
                ctx.stroke()
            }
        }catch(e){
            console.error("Can not draw this Entity\n", e)
            return
        }
    }
}
// Tôi đéo biết tại sao Group lại kế thừa từ Shape
export class Group{
    #coordinates = new Coordinates2(0,0)
    #vectors = []
    #entities
    #dirty = false
    #group = null
    /**
     * @param {...Entity} entities
     */
    constructor(...entities){
        this.#entities = entities
        this.coordsArray = []
        this.#updateCoordsArray(this.#entities)
        this.updateCoordinates()
        this.updateVectors()
        this.#updateGroupProperty()
    }
    get _group(){
        return this.#group
    }
    set _group(group){
        if(group.constructor.name == "Group"){
            this.#group = group
        }
    }
    copy(){
        const gr = new Group(...this.#entities.map(e=>e.copy()))
        gr.coordinates = new Coordinates2(this.coordinates.x, this.coordinates.y)
        return gr
    }
    _markDirty(){
        this.#dirty = true
    }
    /**
     * Update child entities coordinates for transformations
     */
    #updateGroupProperty(){
        for(const entity of this.#entities){
            
            if(entity){
                entity._group = this
            }
        }
    }
    updateAll(){
        this.#updateCoordsArray(this.#entities)
        this.updateVectors()
        this.#dirty = false
    }
    updateVectors(){
        this.#vectors = []
        for(const coords of this.coordsArray){
            this.#vectors.push(coords.subtract(this.coordinates))
        }
    }
    updateCoordinates(){
        if(this.#dirty){this.updateAll()}
        if(this.coordsArray.length == 0){
            this.#coordinates.setCoordinates(0,0)
            return
        }
        let x = 0
        let y = 0
        for(const coords of this.coordsArray){
            x += coords.x
            y += coords.y
        }
        this.x = x/this.coordsArray.length
        this.y = y/this.coordsArray.length
        this.#coordinates.setCoordinates(this.x, this.y)
    }
    get coordinates(){
        return this.#coordinates
    }
    set coordinates(coords){
        if(coords.constructor.name == "Coordinates2"){
            //Đừng sửa, để moveTo có lý do
            this.moveTo(coords.x, coords.y)
            this.updateVectors()
        }
    }
    get entities(){
        return this.#entities
    }
    addEntities(...entities){
        for(const entity of entities){
            this.#entities.push(entity)
            entity._group = this
        }
        this.updateAll()
    }
    clearEntities(){
        for(const entity of this.#entities){
            entity._group = null
        }
        this.#entities = []
        this.#updateCoordsArray(this.#entities)
    }
    #updateCoordsArray(entities){
        this.coordsArray = []
        for(const entity of entities){
            if(entity.x !== null && entity.y !== null){
                this.coordsArray.push(entity.coordinates)
            }
        }
    }
    async applyFunction(func){
        for(const entity of this.#entities){
            func(entity)
        }
    }
    shift(vector){
        if(vector.constructor.name == "Vector2"){
            if(this.#dirty){this.updateAll()}
            this.#coordinates =this.#coordinates.shift(vector)
            for(const entity of this.#entities){
                entity.shift(vector)
            }
            this.updateAll()
            this.group?._markDirty()
        } else{
            throw TypeError("'vector' must be a vector", vector)
        }
    }
    moveTo(x, y){
        if(Number.isFinite(x) && Number.isFinite(y)){
            if(this.#dirty){this.updateAll()}
            this.#coordinates = new Coordinates2(x, y)
            for(let i = 0; i < this.#entities.length; i++){
                this.#entities[i].coordinates = this.coordinates.shift(this.#vectors[i])
            }
            this.updateAll()
            this._group?._markDirty()
        } else{
            throw TypeError("x and y must be finite numbers", `x: ${x}\ny: ${y}`)
        }
    }
    /**
     * Local coordinates to canvas coordinates.
     * @param {Coordinates2} coords 
     * @returns {Coordinates2}
     */
    l2c(coords){
        return new Coordinates2(coords.x + this.x, coords.y + this.y)
    }
    c2l(coords){
        return new Coordinates2(coords.x - this.x, coords.y - this.y)
    }
    draw(ctx){
        for(const entity of this.#entities){
            ctx.save()
            entity.draw(ctx)
            ctx.restore()
        }
    }
}
export class Text extends Entity{
    /**
   * @param {ConstructorParameters<typeof Entity>[0] &{
   *   text?: string,
   *   textAlign?: "center" | "right" | "left",
   *   fontFamily?: string,
   *   fontSize?: number,
   *   textBaseline?: "top" | "hanging" | "middle" | "alphabetic" | "ideographic" | "bottom",
   *   color?: string,
   *   strokeColor?: string,
   *   isYFlipped?: boolean
   * }} properties
   */
    constructor(properties = {}){
        super(properties)
        this.text = properties.text ?? "New Text"
        this.textAlign = properties.textAlign ?? "center"
        this.fontFamily = properties.fontFamily ?? "Arial"
        this.fontSize = properties.fontSize ?? 25
        this.textBaseline = properties.textBaseline ?? "middle"
        this.color= properties.color ?? constants.COLORS.Blue
        this.strokeColor = properties.strokeColor ?? "transparent"
        this.isYFlipped = properties.isYFlipped ?? true
    }
    getProperties(){
        return {
            ...super.getProperties(),
            text: this.text,
            textAlign: this.textAlign,
            fontFamily: this.fontFamily,
            fontSize: this.fontSize,
            textBaseline: this.textBaseline,
            color: this.color,
            strokeColor: this.strokeColor,
            isYFlipped: this.isYFlipped,
        }
    }
    draw(ctx){
        ctx.font = `${this.fontSize}px ${this.fontFamily}`
        ctx.textAlign = this.textAlign
        ctx.textBaseline = this.textBaseline
        ctx.fillStyle = this.color
        ctx.strokeStyle = this.strokeColor
        if(this.isYFlipped){
            ctx.translate(this.x, this.y)
            ctx.scale(1, -1)
            ctx.strokeText(this.text, 0, 0)
            ctx.fillText(this.text, 0, 0)
        } else{
            ctx.scale(1, 1)
            ctx.strokeText(this.text, this.x, this.y)
            ctx.fillText(this.text, this.x, this.y)
        }
    }
}
// WARNING: Thuật toán không thể phân biệt tiệm cận đứng
/**
 * Only works with simple function
*/
export class Graph extends Shape{
    #group
    #xAxis ; #yAxis
    #plot
    #labels
    #func
    #graph
    #niceStep = {x: 1, y: 1}
    // pos
    #xAxisTicks = [] ; #yAxisTicks = []
    #xTicks = new Group()
    #yTicks = new Group()
    /**
     * @param {ConstructorParameters<typeof Shape>[0] &{
     * showNumberMarks?: boolean,
     * showTickMarks?: boolean,
     * tickSize?: number,
     * stepDensity?: number,
     * plotColor?: string,
     * isYFlipped?: boolean
     * pxPerUnit?: [number, number]
     * xRange?: [number, number]
     * yRange?: [number, number]
     * xLabel?: string
     * yLabel?: string
     * labelColor?: string
     * labelSize?: number
     * scientificNotation?: {
     *     enable: boolean,
     *     decimal: number,
     *     threshold: number
     * }
     * }} properties 
     */
    constructor(properties = {}){
        super(properties)
        this.showNumberMarks = properties.showNumberMarks ?? true
        this.showTickMarks = properties.showTickMarks ?? true
        this.tickSize = properties.tickSize ?? 8
        this.plotColor = properties.plotColor ?? constants.COLORS.Yellow
        this.isYFlipped = properties.isYFlipped ?? true
        this.pxPerUnit = properties.pxPerUnit ?? [10,10]
        this.xRange = properties.xRange ?? [-10,10]
        this.yRange = properties.yRange ?? [-10,10]
        this.stepDensity = properties.stepDensity ?? 5
        this.xLabel = properties.xLabel ?? ""
        this.yLabel = properties.yLabel ?? ""
        this.labelColor = properties.labelColor ?? this.color
        this.labelSize = properties.labelSize ?? 20
        if (!properties.scientificNotation){properties.scientificNotation={}}
        this.scientificNotation = {
            enable: properties.scientificNotation.enable ?? true,
            threshold: properties.scientificNotation.threshold ?? 3,
            decimal: properties.scientificNotation.decimal ?? 2
        }
        this.setAxis()
        this.#addTickMarks()
        this.#group = new Group(this.#xAxis, this.#yAxis)
        this.#plot = []
        this.#graph = new Group()
        this.#labels = new Group(
            new Text({
                textAlign: "left",
                textBaseline: "top",
                text: this.xLabel,
                x: this.x + this.pxPerUnit[0]*this.xRange[1] + 10,
                y: this.y + 5,
                color: this.color,
                fontSize: this.labelSize
            }),
            new Text({
                textBaseline: "bottom",
                textAlign: "right",
                text: this.yLabel,
                x: this.x,
                y: this.y + this.pxPerUnit[1]*this.yRange[1] + 10,
                color: this.color,
                fontSize: this.labelSize
            })
        )
    }
    getProperties(){
        return {
            ...super.getProperties(),
            showNumberMarks: this.showNumberMarks,
            showTickMarks: this.showTickMarks,
            tickSize: this.tickSize,
            plotColor: this.plotColor,
            isYFlipped: this.isYFlipped,
            pxPerUnit: this.pxPerUnit,
            xRange: this.xRange,
            yRange: this.yRange,
            stepDensity: this.stepDensity,
            xLabel: this.xLabel,
            yLabel: this.yLabel,
            labelColor: this.labelColor,
            labelSize: this.labelSize,
            scientificNotation: {
                enable: this.scientificNotation.enable,
                threshold: this.scientificNotation.threshold,
                decimal: this.scientificNotation.decimal
            }
        }
    }
    get function(){
        return this.#func
    }
    set function(func){
        if(typeof func == 'function'){
            this.clearPlotAndGraph()
            this.#func = func
            this.#updatePlot()
        }else{
            throw new TypeError('func must be a function')
        }
    }
    //graph2canvas nếu quên
    /**
     * Graph coordinates to canvas coordinates
     * @param {Coordinates2} coords 
     * @returns {Coordinates2}
     */
    g2c(coords){
        return new Coordinates2(
            coords.x*this.pxPerUnit[0] + this.x,
            coords.y*this.pxPerUnit[1] + this.y
        )
    }
    /**
     * Canvas coordinates to graph coordinates
     * @param {Coordinates2} coords 
     * @returns {Coordinates2}
     */
    c2g(coords){
        return new Coordinates2(
            (coords.x - this.x)/this.pxPerUnit[0],
            (coords.y - this.y)/this.pxPerUnit[1]
        )
    }
    #createPoints(){
        const xyRatio = this.pxPerUnit[0]/this.pxPerUnit[1]
        const originalXStep = 1/this.pxPerUnit[0]
        let xStep = originalXStep
        function getXStep(derivative){
            derivative = Math.abs(derivative)*xyRatio
            if(!Number.isFinite(derivative)){
                return originalXStep / 10
            }            
            return Math.max(originalXStep*(1/(derivative + 1)), originalXStep/10)
        }
        const threshold = 1/this.pxPerUnit[1] //unit
        let tangent = getTangent(this.#func, this.xRange[0])
        let factors = {
            a: tangent.a, b: tangent.b
        }
        const f1 = this.#func(this.xRange[0])
        if(f1 <= this.yRange[1] && f1 >= this.yRange[0]){
            const newCoords = this.g2c(new Coordinates2(this.xRange[0], this.#func(this.xRange[0])))
            newCoords.isInRange = true
            this.#plot.push(
                newCoords
            )
        }
        function addPoint(x, f, isInRange){
            const newCoords = this.g2c(new Coordinates2(x, f))
            newCoords.isInRange = isInRange
            this.#plot.push(
                newCoords
            )
            tangent = getTangent(this.#func, x)
            factors.a = tangent.a
            factors.b = tangent.b
            return newCoords
        }
        for(let x = this.xRange[0]; x < this.xRange[1]; x+=xStep){
            xStep = getXStep(factors.a)
            let g = factors.a*x + factors.b
            let f = this.#func(x)
            let delta = Math.abs(g-f)
            const isInRange = f >= this.yRange[0] - 3/this.pxPerUnit[1] && f <= this.yRange[1] + 3/this.pxPerUnit[1]
            const lastCoords = this.#plot[this.#plot.length - 1]
            if(
                ((delta >= threshold &&
                Number.isFinite(f))||(this.#plot.length == 0))&& 
                isInRange
            ){
                addPoint.bind(this)(x, f, isInRange)
                // quá cong, tự lùi về bớt để tăng mật độ
                // x -= 0.5*originalXStep
            } else if(
                (
                    Math.abs(f - this.yRange[0])*this.pxPerUnit[1] <= 7 || 
                    Math.abs(f - this.yRange[1])*this.pxPerUnit[1] <= 7
                ) &&
                Number.isFinite(f) &&
                this.#plot.length > 0 &&
                lastCoords.isInRange
            ){
                addPoint.bind(this)(x, f, isInRange)
                // x -= 0.5*originalXStep
            }
            if(
                this.#plot.length > 1 && 
                !lastCoords.isInRange &&
                this.#plot[this.#plot.length - 2].isInRange
            ){
                addPoint.bind(this)(x,f, false)
            }
        }
        const f2 = this.#func(this.xRange[1])
        if(f2 <= this.yRange[1] && f2 >= this.yRange[0]){
            const newCoords = this.g2c(new Coordinates2(this.xRange[1], this.#func(this.xRange[1])))
            newCoords.isInRange = true
            this.#plot.push(
                newCoords
            )
        }
    }
    #connectPoints(){
        const lines = []
        for(let i = 1; i < this.#plot.length; i++){
            if(this.#plot[i].isInRange && this.#plot[i - 1].isInRange){
                lines.push(
                    new Line({
                        start: this.#plot[i-1],
                        end: this.#plot[i], color: this.plotColor,
                        strokeWidth: this.strokeWidth
                    }),
                )
            }
            // this.#graph.addEntities(
            //     new Circle({
            //             color: constants.COLORS.Red,
            //             radius: 3,
            //             x: this.#plot[i].x, y: this.#plot[i].y
            //         })
            // )
        }
        this.#graph.addEntities(...lines)
    }
    #updatePlot(){
        this.#createPoints()
        this.#connectPoints()
    }
    drawGraph(ctx){
        this.#graph.draw(ctx)
    }
    clearPlotAndGraph(){
        this.#plot = []
        this.#graph.clearEntities()
    }
    setAxis(){
        let factor = 1
        if(!this.isYFlipped){factor = -1}
        
        this.#xAxis = new Arrow({
            start: new Coordinates2(this.x + this.xRange[0]*this.pxPerUnit[0], this.y),
            end: new Coordinates2(this.x + this.xRange[1]*this.pxPerUnit[0], this.y),
            strokeColor: this.color,
            strokeWidth: this.strokeWidth
        })
        this.#yAxis = new Arrow({
            start: new Coordinates2(this.x, this.y + factor*this.yRange[0]*this.pxPerUnit[1]),
            end: new Coordinates2(this.x, this.y + factor*this.yRange[1]*this.pxPerUnit[1]),
            strokeColor: this.color,
            strokeWidth: this.strokeWidth
        })
    }
    get stepDensity(){
        return this._stepDensity
    }
    set stepDensity(density){
        this._stepDensity = density
        this.#niceStep.x = getNiceStep(this.xRange[1] - this.xRange[0], density)
        this.#niceStep.y = getNiceStep(this.yRange[1] - this.yRange[0], density)
    }
    // Thêm vạch số
    #addTickMarks(){
        function addNumber(tickCoords, isX = true){
            if(this.showNumberMarks){
                if(isX){
                    const rawValue = ((tickCoords.x - this.x)/(this.pxPerUnit[0]))
                    const value = this.scientificNotation.enable ? 
                    toScientificNotation(rawValue, this.scientificNotation.threshold, this.scientificNotation.decimal) :
                    rawValue
                    this.#xTicks.addEntities(
                        new Text({
                            color: this.color,
                            fontSize: 15,
                            x: tickCoords.x,
                            y: tickCoords.y - this.tickSize,
                            textBaseline: "top",
                            text: `${value}`,
                            fontSize: this.labelSize
                        })
                    )
                } else{
                    const rawValue = ((tickCoords.y - this.y)/(this.pxPerUnit[1]))
                    const value = this.scientificNotation.enable ? 
                    toScientificNotation(rawValue, this.scientificNotation.threshold, this.scientificNotation.decimal) :
                    rawValue
                    this.#yTicks.addEntities(
                        new Text({
                            color: this.color,
                            y: tickCoords.y,
                            x: tickCoords.x - this.tickSize,
                            textAlign: "right",
                            text: `${value}`,
                            fontSize: this.labelSize
                        })
                    )
                }
            }
        }
        function addTick(tickCoords, isX = true){
            if(isX){
                this.#xTicks.addEntities(
                    new Line({
                        color: this.color,
                        start: new Coordinates2(tickCoords.x, this.y - this.tickSize/2),
                        end: new Coordinates2(tickCoords.x, this.y + this.tickSize/2),
                        strokeWidth: this.strokeWidth
                    })
                )
                addNumber.bind(this)(tickCoords, isX)
            } else{
                this.#yTicks.addEntities(
                    new Line({
                        color: this.color,
                        start: new Coordinates2(this.x - this.tickSize/2, tickCoords.y),
                        end: new Coordinates2(this.x + this.tickSize/2, tickCoords.y),
                        strokeWidth: this.strokeWidth
                    })
                )
                addNumber.bind(this)(tickCoords, isX)
            }
        }
        const vectorX = new Vector2(this.#niceStep.x*this.pxPerUnit[0], 0)
        const vectorY = new Vector2(0, this.#niceStep.y*this.pxPerUnit[1])
        // Lặp trục x dương
        for(let i = 0; i < Math.floor(this.xRange[1]/this.#niceStep.x); i++){
            const tick = this.coordinates.shift(vectorX.multiply(i + 1))
            addTick.bind(this)(tick)
        }
        // x âm
        for(let i = 0; i < Math.floor(Math.abs(this.xRange[0])/this.#niceStep.x); i++){
            const tick = this.coordinates.shift(vectorX.multiply( - i - 1))
            addTick.bind(this)(tick)
        }
        // Lặp trục y dương
        for(let i = 0; i < Math.floor(this.yRange[1]/this.#niceStep.y); i++){
            const tick = this.coordinates.shift(vectorY.multiply(i + 1))
            addTick.bind(this)(tick, false)
        }
        // y âm
        for(let i = 0; i < Math.floor(Math.abs(this.yRange[0])/this.#niceStep.y); i++){
            const tick = this.coordinates.shift(vectorY.multiply( - i - 1))
            addTick.bind(this)(tick, false)
        }
    }
    #drawTickMarks(ctx){
        if(this.showTickMarks){
            this.#xTicks.draw(ctx)
            this.#yTicks.draw(ctx)
        }
    }
    draw(ctx){
        console.log(this.#group.coordinates);
        
        this.#group.draw(ctx)
        this.#labels.draw(ctx)
        this.drawGraph(ctx)
        this.#drawTickMarks(ctx)
    }
}

export class Rectangle extends Shape{
    #height; #width
    /**
     * 
     * @param {ConstructorParameters<typeof Shape>[0] & {
     * width?: number,
     * height?: number
     * }} properties 
     */
    constructor(properties = {}){
        super(properties)
        this.#width = properties.width ?? 50
        this.#height = properties.height ?? 50
        this.#updateOriginalVectors()
    }
    getProperties(){
        return {
            ...super.getProperties(),
            width: this.width,
            height: this.height,
        }
    }
    get width(){
        return this.#width
    }
    set width(value){
        this.#width = value
        this.#updateOriginalVectors()
    }
    get height(){
        return this.#height
    }
    set height(value){
        this.#height = value
        this.#updateOriginalVectors()
    }
    #updateOriginalVectors(){
        this.originalVectors = [
            new Vector2(-this.width/2, -this.height/2),
            new Vector2(this.width/2, -this.height/2),
            new Vector2(this.width/2, this.height/2),
            new Vector2(-this.width/2, this.height/2)
        ]
    }
    resize(width, height){
        this.width = width
        this.height = height
        this.#updateOriginalVectors()
    }
    draw(ctx){
        try{
            ctx.beginPath()
            ctx.lineWidth = this.strokeWidth;
            const vectors = this.vectors
            ctx.moveTo(vectors[0].x + this.x, vectors[0].y + this.y)
            ctx.lineTo(vectors[1].x + this.x, vectors[1].y + this.y)
            ctx.lineTo(vectors[2].x + this.x, vectors[2].y + this.y)
            ctx.lineTo(vectors[3].x + this.x, vectors[3].y + this.y)
            ctx.lineTo(vectors[0].x + this.x, vectors[0].y + this.y - this.strokeWidth/2)
            if(this.color !== null){
                ctx.fillStyle = this.color
                ctx.fill()
            }
            ctx.closePath()
            if(this.strokeColor !== null){
                ctx.strokeStyle = this.strokeColor;
                ctx.stroke()
            }
        }catch(e){
            console.error("Can not draw this Entity\n", e)
            return
        }
    }
}
export class Arc extends Shape{
    #renderRadius
    /**
     * 
     * @param {ConstructorParameters<typeof Shape>[0] &{
     * radius?: number,
     * startAngle?: number,
     * endAngle?: number,
     * strokeColor?: string,
     * color?: string
     * }} properties 
     */
    constructor(properties = {}){
        super(properties)
        this.radius = properties.radius ?? 25
        this.startAngle = properties.startAngle ?? 0
        this.endAngle = properties.endAngle ?? Math.PI/2
        this.strokeColor = properties.strokeColor ?? constants.COLORS.Blue
        this.color = null
        this.scale = 1
    }
    getProperties(){
        return {
            ...super.getProperties(),
            radius: this.radius,
            startAngle: this.startAngle,
        }
    }
    get radius(){
        return this._radius
    }
    set radius(value){
        this._radius = value
        this.updateVectors()
    }
    resize(radius){
        this.radius = radius
    }
    updateVectors(){
        this.#renderRadius = this.scale*this.radius
    }
    draw(ctx){
        try{
            ctx.beginPath()
            ctx.arc(this.x, this.y, this.#renderRadius, this.startAngle, this.endAngle)
            if(this.color !== null){
                ctx.fillStyle = this.color
                ctx.fill()
            }
            ctx.lineWidth = this.strokeWidth;
            if(this.strokeColor !== null){
                ctx.strokeStyle = this.strokeColor
                ctx.stroke()
            }
        }catch(e){
            console.error("Can not draw this Entity");
            return
        }
    }
}
export class Circle extends Arc{
    /**
     * @param {ConstructorParameters<typeof Arc>[0] &{
     * radius?: number,
     * strokeColor?: string,
     * color?: string
     * }} properties 
     */
    constructor(properties = {}){
        super(properties)
        this.startAngle = 0
        this.endAngle = Math.PI*2
        this.color = properties.color ?? constants.COLORS.Blue
        this.strokeColor = properties.strokeColor ?? null
    }
    getProperties(){
        return {
            ...super.getProperties(),
            color: this.color,
            strokeColor: this.height,
        }
    }
}