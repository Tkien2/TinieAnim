import { superscript } from "./constants.js"
export class Matrix{
    #matrix
    #isValid = true
    /**
     * 
     * @param {number[][]} matrix 
     */
    constructor(matrix){
        this.#matrix = matrix
        this.#checkMatrix()
    }
    set matrix(matrix){
        if(Array.isArray(matrix)){
            this.#matrix = matrix
        } else{
            throw TypeError("Matrix must be an array")
        }
    }
    get matrix(){
        return this.#matrix
    }
    #checkMatrix(){
        if(!Array.isArray(this.matrix) || this.matrix.length <= 0){
            console.error("Matrix must be an Array and can not be empty");
            this.#isValid = false;
            return
        }
        let col = this.matrix[0].length
        for(const row of this.matrix){
            if(Array.isArray(row)){
                if(row.length !== col){
                    console.error("All rows must have the same length (columns)")
                    this.#isValid = false;
                    return
                }
                for(const value of row){
                    if(typeof value !== 'number' || !Number.isFinite(value)){
                        console.error("Value is not valid",this.matrix)
                        this.#isValid = false
                        return
                    }
                }
            } else{
                console.error(`Matrix must be an Array. ${row} is not an Array`);
                this.#isValid = false;
                return
            }
        }
    }
    isValid(){
        return this.#isValid
    }
    changeValue(rowIndex, columnIndex, value){
        if(Number.isFinite(rowIndex) && Number.isFinite(columnIndex) && Number.isFinite(value)){
            this.matrix[rowIndex][columnIndex] = value
        } else{
            console.error("All parameters must be finite numbers")
        }
    }
    multiply(matrix){
        let A = {
            rows: this.matrix.length,
            cols: this.matrix[0].length
        }
        let B = {
            rows: matrix.matrix.length,
            cols: matrix.matrix[0].length
        }
        if(this.isValid() && matrix.isValid()){
            if(A.cols === B.rows){
                let newMatrix = []
                for(let rA = 0; rA < A.rows; rA++){
                    let rC = []
                    for(let cB = 0; cB < B.cols; cB++){
                        let sum = 0
                        for(let cA = 0; cA < A.cols; cA++){
                            sum += this.matrix[rA][cA]*matrix.matrix[cA][cB]
                        }
                        rC.push(sum)
                    }
                    newMatrix.push(rC)
                }
                return new Matrix(newMatrix)
            }
        }
        console.error("Can not multiply these matrixes")
    }
}
export class Vector2{
    #x; #y
    /**
     * 
     * @param {number} x 
     * @param {number} y 
     */
    constructor(x,y){
        this.#x = x
        this.#y = y
    }
    set x(x){
        if(Number.isFinite(x)){
            this.#x = x
        } else{
            throw new Error("x must be a finite number")
        }
    }
    set y(y){
        if(Number.isFinite(y)){
            this.#y = y
        } else{
            throw new Error("y must be a finite number")
        }
    }
    get x(){
        return this.#x
    }
    get y(){
        return this.#y
    }
    setVector(x,y){
        if(Number.isFinite(x) && Number.isFinite(y)){
            this.x = x
            this.y = y
        } else{
            throw TypeError("x and y must be finite numbers")
        }
    }
    get length(){
        return Math.sqrt(this.x*this.x + this.y*this.y)
    }
    add(vector2){
        return new Vector2(vector2.x + this.x, vector2.y + this.y)
    }
    subtract(vector2){
        return new Vector2(this.x - vector2.x, this.y - vector2.y)
    }
    multiply(scalar){
        return new Vector2(this.x*scalar, this.y*scalar)
    }
    toMatrix(){
        return new Matrix([[this.x],[this.y]])
    }
    copy(){
        return this
    }
    dot(vector){
        if(vector.constructor.name === "Vector2"){
            return this.x*vector.x + this.y*vector.y
        } else{
            throw TypeError("'vector' must be a vector", vector)
        }
    }
    isEqual(vector){
        if(vector.constructor.name === "Vector2"){
            return this.x == vector.x && this.y == vector.y
        }else{
            throw TypeError("'vector' must be a vector", vector)
        }
    }
}
export class Coordinates2{
    #x; #y
    /**
     * 
     * @param {number} x 
     * @param {number} y 
     */
    constructor(x,y){
        this.#x = x
        this.#y = y
    }
    setCoordinates(x,y){
        if(Number.isFinite(x) && Number.isFinite(y)){
            this.#x = x
            this.#y = y
        } else{
            throw TypeError("x and y must be finite numbers")
        }
    }
    get x(){
        return this.#x
    }
    set x(x){
        if (Number.isFinite(x))  this.#x = x
    }
    get y(){
        return this.#y
    }
    set y(y){
        if (Number.isFinite(y))  this.#y = y
    }
    subtract(coords2){
        return new Vector2(this.x - coords2.x, this.y - coords2.y)
    }
    shift(vector2){
        return new Coordinates2(this.x + vector2.x, this.y + vector2.y)
    }
    copy(){
        return this
    }
    isEqual(coords){
        if(coords.constructor.name === "Coordinates2"){
            return this.x == coords.x && this.y == coords.y
        }else{
            throw TypeError("'coords' must be a vector", coords)
        }
    }
}
export function CubicBezierCurve(t, isX = true, controlPoints = [[0.5,0],[0.5,1]]){
    if ((controlPoints[0][0] >= 0 && controlPoints[0][0] <=1) && (controlPoints[1][0] >= 0 && controlPoints[1][0] <=1)){
        if(isX){
            return 3*Math.pow(1-t,2)*t*controlPoints[0][0] + 3*(1-t)*t*t*controlPoints[1][0] + t*t*t
        } else{
            return 3*Math.pow(1-t,2)*t*controlPoints[0][1] + 3*(1-t)*t*t*controlPoints[1][1] + t*t*t
        }
    } else{
        // giới hạn chỉ cho phép hàm Bezier không có cực trị
        console.error("The x-coordinate of the control point must be within the interval (0, 1)")
    }
}
//đơn điệu + đồng biến
export function BinarySearch(target, func, min=0, max=1, decimalPoint = 6){
    let l = min
    let r = max
    let i = (r + l)/2
    let value = null
    const factor = 10**decimalPoint
    target = Math.round(target*factor)/factor
    for(let k = 0; k<=30; k++){
        value = func(i)
        if(value > target){
            r = i
        } else {
            l = i
        }
        if(Math.round(value*factor)/factor == target){
          return i
        }
        i = (r + l)/2
    }
    console.warn("Can not find the value you are looking for")
    return undefined
}
export function getNiceStep(value, n){
    if(value == 0){
        throw new Error("value can not be 0")
    }
    const rawStep = Math.abs(value)/n
    const step = 10**(Math.floor(Math.log10(rawStep)))
    const niceStepsArray = [1,2,5]
    const closest = {
        index: 0,
        value: null
    }
    for(let i = 0; i < niceStepsArray.length; i++){
        let delta = Math.abs(niceStepsArray[i]*step-rawStep)
        if(closest.value == null){
            closest.index = i
            closest.value = delta
        } else{
            if(delta < closest.value){
                closest.value = delta
                closest.index = i
            }
        }
    }
    return niceStepsArray[closest.index]*step
}
export function getDerivative(func, x){
    const dx = 1e-6
    const dy = func(x + dx) - func(x)
    return dy/dx
}
/**
 * y = ax + b
 * @param {function} func 
 * @param {number} x
 * @returns {{number, number}} {a, b}
 */
export function getTangent(func, x){
    const a = getDerivative(func, x)
    const y = func(x)
    return {a: a, b: -a*x + y}
}
export function toScientificNotation(x, threshold = 9, decimal = 6){
    let a = 0
    let b = 0
    if (x/(10**threshold) >= 1){
        b = Math.floor(Math.log10(x))
        a = Math.round(x/(10**b)*(10**decimal))/(10**decimal)
        if(Number.isNaN(a) || Number.isNaN(b)){
            return 'ERROR'
        }
        b = [...String(b)].map(c => superscript[c] ?? c).join("")
        if(a != 1){
            return `${a}×10${b}`
        } else{
            return `10${b}`
        }
    } else if(x === Infinity || typeof x !== 'number'){
        return 'ERROR'
    } else{
        return x
    }
}