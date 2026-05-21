const app = Vue.createApp({});

const mapview = {
    name:"Mapview",
    data() {
        return {
            datamap:[],         /* Loaded map data will be stored here */
            datafactions:[],    /* Loaded faction data will be stored here */
            selectedStar:{},    /* The currently selected star system */
            zoom:1,             /* Current zoom level */
            style:{
                position: "fixed",
                left:"0%",
                top:"0%",
                width:"100%",
                height:"100%",
                display:"flex",
                justifyContent:"center",
                alignItems:"center",
                overflowX:"scroll",
                overflowY:"scroll",
                backgroundColor:"grey",
            },
            dragging:false,
            dragStartPosition:{x:0, y:0},
            dragCurrentPosition:{x:0, y:0},
        }
    },
    methods: {
        async getData(url)
        {
            try {
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error(`Response status: ${response.status}`);
                }
                const result = await response.json();
                return result;
            } catch (error) {
                console.error(error.message);
            }
            return null;
        },
        onStarClicked(star)
        {
            this.selectedStar = star;
            console.log("selectedStar updated:", this.selectedStar['distance (LY)'] + " LY");
        },
        close()
        {
            this.selectedStar = {};
        },
        updateScale()
        {
            this.zoom = 1/window.devicePixelRatio;
            console.log("zoom:", this.zoom);
        },
        starDragMap(e)
        {
            this.dragStartPosition = { x:e.clientX, y:e.clientY };
            this.dragCurrentPosition = this.dragStartPosition;
            this.dragging = true;
        },
        endDragMap(e)
        {
            this.dragging = false;
            this.dragStartPosition = { x:0, y:0 };
        },
        onDragMap(e)
        {
            if(!this.dragging) {return;}
            const moveX = this.dragCurrentPosition.x - e.clientX;
            const moveY = this.dragCurrentPosition.y - e.clientY;
            var el = document.getElementById("vue-app");
            var el = this.$refs.mapview;
            el.scrollBy(moveX, moveY, "smooth");
            this.dragCurrentPosition = { x:e.clientX, y:e.clientY };
        }
    },
    template:`<div ref="mapview" class="mapview" :style="style">
        <starlayer 
            :datamap="datamap" 
            :datafactions="datafactions" 
            @star-clicked="onStarClicked" 
            @mousedown="starDragMap" 
            @mousemove="onDragMap"></starlayer>
    </div>
    <div :style="{ transform: 'scale(' + zoom + ')' }" style="position:absolute; transform-origin: top left; top:0px; left:0px;background-color:white;" v-if="selectedStar.iD">
        <h3>{{ selectedStar.systemName }}</h3>
        <p @click="close">close</p>
        <p>{{ selectedStar['distance (LY)'] }} LY</p>
        <p>x:{{ selectedStar.x }}, y:{{ selectedStar.y }}</p>
    </div>
    `,
    mounted:async function() {
        const [map, factions] = await Promise.all([
            this.getData("json/is-map.json"),
            this.getData("json/is-factions.json")
        ]);
        this.datamap = map;
        this.datafactions = factions;
        console.log("stars:", this.datamap.length);
        console.log("factions:", this.datafactions.length);
        window.visualViewport?.addEventListener('resize', this.updateScale);
        window.addEventListener('mouseup', this.endDragMap);
    }
};
const starlayer = {
    name:"Starlayer",
    props:{
        datamap:{type:Array, default:()=>[]},
        datafactions:{type:Array, default:()=>[]},
    },
    data() {
        return {
            mapsize:{},
            mapStyle:{}
        };
    },
    methods: {
        onStarClicked(star){
            this.$emit('star-clicked', star);
        },
        getMapSize()
        {
            let obj = {
                minX: 0,
                minY: 0,
                maxX: 0,
                maxY: 0,
                width: 0,
                height: 0,
                center: {
                    x: 0,
                    y: 0
                },
                margin:50
            };
            this.datamap.forEach(star => {
                if(Number(star.x) < obj.minX) obj.minX = Number(star.x);
                if(Number(star.y) < obj.minY) obj.minY = Number(star.y);
                if(Number(star.x) > obj.maxX) obj.maxX = Number(star.x);
                if(Number(star.y) > obj.maxY) obj.maxY = Number(star.y);
            });
            obj.width = obj.maxX - obj.minX;
            obj.height = obj.maxY - obj.minY;
            return obj;
        }
    },
    computed: {
        compMapStyle(){
            return {
                position: "relative",
                minWidth: (this.mapsize.width + this.mapsize.margin * 2) + "px",
                minHeight: (this.mapsize.height + this.mapsize.margin * 2) + "px",
                width: (this.mapsize.width + this.mapsize.margin * 2) + "px",
                height: (this.mapsize.height + this.mapsize.margin * 2) + "px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "black",
                cursor: "grab",
            }
        },
        compStarPosition(){
            return (star) => {
                return {
                    position: "absolute",
                    left: Number(star.x) + "px",
                    top: Number(star.y) + "px"
                }
            }
        }
    },
    template:`<div class="starlayer" :style="compMapStyle">
        <div style="position:relative;">
            <star v-for="star in datamap" :key="star.id" :star="star" :style="compStarPosition(star)" @star-clicked="onStarClicked"></star>
        </div>
    </div>`,
    watch: {
        datamap(newVal) {
            console.log("datamap updated:", newVal.length);
            console.log("map size:");
            console.log(this.mapsize = this.getMapSize());
        }
    }
};
const star = {
    name:"Star",
    props:{
        star:{type:Object, default:()=>({})}
    },
    data() {
        return {
            style:{
                position: "absolute",
                left: "-3px",
                top: "-3px",
                width: "6px",
                height: "6px",
                backgroundColor: "white",
                borderRadius: "50%",
                cursor: "pointer",
            }
        };
    },
    methods: {
        onClick(e){
            console.log("clicked star:", this.star.systemName);
            this.$emit('star-clicked', this.star);
        }
    },
    template:`<div :style="style" @click="onClick"></div>`
}

app.component('mapview', mapview);
app.component('starlayer', starlayer);
app.component('star', star);

app.mount('#vue-app');