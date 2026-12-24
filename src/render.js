import { animation, timingFunction } from "./animation.js"
import { Coordinates2, Matrix } from "./math.js"
export function createScreen(width, height, parent = null, position = "beforeend", scale = 1, flipYAxis = true) {
    const canvas = document.createElement("canvas")
    canvas.height = height
    canvas.width = width
    canvas.style.scale = scale
    if (flipYAxis) {
        canvas.getContext("2d").translate(0, canvas.height)
        canvas.getContext("2d").scale(1, -1)
    }
    const parentElement = parent ?? document.querySelector("body")
    parentElement.insertAdjacentElement(position, canvas)
    return {
        element: canvas,
        ctx: canvas.getContext("2d")
    }
}
export class Scene {
    //Chỉnh toạ độ thì sửa toạ độ này, tránh tạo nhiều object
    #lastTimestamp = 0
    #isPlaying = false
    #entities = []
    #isRendered = false
    #backgroundColor = "white"
    #updateFunctions = []
    #dt = 0
    #ctx; #canvas
    /**
     * 
     * @param {HTMLElement} canvas 
     */
    constructor(canvas){
        this.#ctx = canvas.getContext("2d")
        this.#canvas = canvas
        this.currentId = 0
    }
    get ctx(){
        return this.#ctx
    }
    get canvas(){
        return this.#canvas
    }
    get entities(){
        return [...this.#entities]
    }
    addEntities(...entities){
        for(let e of entities){
            this.#entities.push(e)
            // e.setId(this.currentId)
            // this.currentId += 1
        }
    }
    removeEntities(...entities){
        for(let e of entities){
            const index = this.#entities.indexOf(e)
            if(index !== -1){
                this.#entities.splice(index,1)
            }
        }
    }
    render(){
        this.clear()
        this.#paintBackgroundColor()
        for(let e of this.#entities){
            try{
                this.#ctx.save()
                e.draw(this.#ctx)
                this.#ctx.restore()
            } catch(error){
                console.error("Can not render this entity",e,"==========\n",error)
                this.#isRendered = false
                return
            }
        }
        this.#isRendered = true
    }
    play(){
        if(this.#isRendered && !this.#isPlaying){
            this.#isPlaying = true
            requestAnimationFrame(this.#loop.bind(this))
        } else{
            console.error("You must render first")
        }
        this.#lastTimestamp = null
    }
    pause(){
        if(this.#isRendered){
            this.#isPlaying = false
        } else{
            console.error("You must render first")
        }
    }
    #loop(timestamp){
        timestamp = timestamp ?? 0
        this.#dt = this.#lastTimestamp === null ? 1/60 : (timestamp - this.#lastTimestamp)/1000
        this.#dt = Math.min(this.#dt, 1/30)
        this.#lastTimestamp = this.#dt >= 1/60 ? timestamp : this.#lastTimestamp
        if(this.#isPlaying){
            if(this.#dt >= 1/61){
                for(let func of this.#updateFunctions){
                    if(func.isEnabled){
                        try{
                            func(this.#dt)
                        } catch(e){
                            console.error("There is something wrong with updateFunction.\n", e)
                            this.pause()
                        }
                    }
                }
                this.render()
            }
            requestAnimationFrame(this.#loop.bind(this))
        }
    }
    clear(){
        this.#ctx.clearRect(0,0,this.#canvas.width,this.#canvas.height)
    }
    setBackgroundColor(color){
        this.#backgroundColor = color
    }
    #paintBackgroundColor(){
        this.#ctx.fillStyle = this.#backgroundColor
        this.#ctx.fillRect(
            0,0,
            this.#canvas.width, this.#canvas.height
        )
    }
    addUpdater(updateFunction){
        if(typeof updateFunction == "function"){
            this.#updateFunctions.push(updateFunction)
            updateFunction.isEnabled = true
        } else{
            console.error("updateFunction must be a function")
        }
    }
    removeUpdater(updateFunction){
        const index = this.#updateFunctions.indexOf(updateFunction)
        if(index !== -1){
            this.#updateFunctions.splice(index,1)
        }else{
            console.warn("updateFunction not found:", updateFunction)
        }
    }
    disableUpdater(updateFunction){
        if(typeof updateFunction == "function"){
            updateFunction.isEnabled = false
        } else{
            console.error("updateFunction must be a function")
        }
    }
    enableUpdater(updateFunction){
        if(typeof updateFunction == "function"){
            updateFunction.isEnabled = true
        } else{
            console.error("updateFunction must be a function")
        }
    }
    async wait(s){
        return new Promise((resolve)=>{
            setTimeout(resolve, s*1000)
        })
    }
    //Công thức chung: [giá trị đầu] + [biến thiên]*[tiến độ]
    #changeProperties(calcFunc, duration = 1, timingFunc = animation.LINEAR){
        if(duration>0 && Number.isFinite(duration)){
            return new Promise(resolve => {
                let elapsed = 0
                const updater = (dt)=>{
                    elapsed += dt
                    let progress = Math.min(elapsed/duration, 1)
                    let easedProgress = timingFunction(progress, timingFunc)
                    calcFunc(easedProgress)
                    if(progress>=1){
                        this.removeUpdater(updater)
                        resolve()
                    }
                }
                this.addUpdater(updater)
            })
        } else{
            console.error("Duration must be a finite number and greater than 0")
        }
    }
    // TODO: nhớ kiểm tra lại xem có tạo Object mới không cần thiết không
    async moveTo(entity, coords2, duration = 1, timingFunc = animation.EASE_IN_OUT){
        const startPos = entity.coordinates
        await this.#changeProperties((easedProgress)=>{
            entity.coordinates = startPos.shift(coords2.subtract(startPos).multiply(easedProgress))
        }, duration, timingFunc)
    }
    async shift(entity, vector2, duration = 1, timingFunc = animation.EASE_IN_OUT){
        await this.moveTo(entity, entity.coordinates.shift(vector2), duration, timingFunc)
    }
    async scale(entity, scale, duration = 1, timingFunc = animation.EASE_IN_OUT){
        const startScale = entity.scale
        await this.#changeProperties((easedProgress)=>{
            entity.scale = startScale + (scale - startScale)*easedProgress
        }, duration, timingFunc)
    }
    async rotate(entity, rad, duration = 1, timingFunc = animation.EASE_IN_OUT){
        const startAngle = entity.rotation
        await this.#changeProperties((easedProgress)=>{
            entity.rotation = startAngle + (rad - startAngle)*easedProgress
        }, duration, timingFunc)
    }
    async transform(entity, matrix, duration = 1, timingFunc = animation.EASE_IN_OUT){
        let m = new Matrix([[0,0],[0,0]])
        const entityMatrix = entity.matrix
        await this.#changeProperties((easedProgress)=>{
            for(let r = 0; r < entityMatrix.matrix.length; r++){
                for(let c = 0; c < entityMatrix.matrix[r].length; c++){
                    const cellValue = entityMatrix.matrix[r][c]
                    m.changeValue(r,c, cellValue + (matrix.matrix[r][c] - cellValue)*easedProgress)
                }
            }
            entity.matrix = m
        }, duration, timingFunc)
    }
    /**
     * 
     * @param {Object} entity 
     * @param {Coordinates2} start 
     * @param {Coordinates2} end 
     * @param {number} duration 
     * @param {"LINEAR" | "EASE_OUT" | "EASE_IN_OUT" | "EASE_IN"} timingFunc
     * Only works for `Line` and `Arrow`
     */
    async setStartAndEndPoint(entity, start, end, duration = 1, timingFunc){
        if(entity.constructor.name === "Line" || entity.constructor.name === "Arrow"){
            const start0 = entity.start
            const end0 = entity.end
            const coords1 = new Coordinates2()
            const coords2 = new Coordinates2()
            await this.#changeProperties((easedProgress)=>{
                coords1.setCoordinates(
                    start0.x + (start.x - start0.x)*easedProgress,
                    start0.y + (start.y - start0.y)*easedProgress
                )
                coords2.setCoordinates(
                    end0.x + (end.x - end0.x)*easedProgress,
                    end0.y + (end.y - end0.y)*easedProgress
                )
                entity.setStartAndEndPoint(coords1,coords2)
            }, duration, timingFunc)
        }
    }
    copy(){
        return Object.assign(new Scene, this)
    }
}