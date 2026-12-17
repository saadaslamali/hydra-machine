//Hydra Machine v3 (Hydra Body Machine v2)

//Modified from Aaryan Pashine's Hydra Interface
//https://github.com/caizoryan/hydra-interface

//Using a local instance of Hydra.js
//https://github.com/ojack/hydra

//also using Geikha's hyper-hydra hydra-blend extension
//https://github.com/geikha/hyper-hydra

//Using p5.ble.js from https://itpnyu.github.io/p5ble-website/
//Uses Pattern 3 (streaming) and 4 (bi-directional) from Nick Puckett's documentation of the p5.ble.js library: https://github.com/DigitalFuturesOCADU/df-pong/blob/main/ble/BLE-BASICS.md

import { reactive } from "./chowk.js";
import { dom } from "./dom.js";

const frame = document.querySelector("iframe");
const codeEl = document.querySelector("#code");
const interfaceEl = document.querySelector("#interface");
export const round = (n, r) => Math.ceil(n / r) * r;

//BLE STUFF
let myBLE;
let commandCharacteristic;
let statusCharacteristic;
let tempCharacteristic;
let currentStatus = 0;
let number_check = 0;
let number_check_2 = [];
const serviceUuid = "19B10040-E8F2-537E-4F6C-D104768A1214";
const commandCharUuid = "19B10041-E8F2-537E-4F6C-D104768A1214";
const statusCharUuid = "19B10042-E8F2-537E-4F6C-D104768A1214";
const tempCharUuid = "19B10031-E8F2-537E-4F6C-D104768A1214";

function connectToBLE() {
  myBLE = new p5ble();
  myBLE.connect(serviceUuid, gotCharacteristics);
  
}

async function gotCharacteristics(error, characteristics) {
  if (error) return;
  for (let i = 0; i < characteristics.length; i++) {
    const uuid = characteristics[i].uuid.toUpperCase();
    if (uuid === commandCharUuid) {
      commandCharacteristic = characteristics[i];
    }
    if (uuid === statusCharUuid) {
      statusCharacteristic = characteristics[i];
      // Start receiving status updates
   await  myBLE.startNotifications(statusCharacteristic, handleStatus, 'string');
    }
        if (uuid === tempCharUuid) {
      tempCharacteristic = characteristics[i];
      // Start receiving status updates
   await  myBLE.startNotifications(tempCharacteristic, handleNotifications, 'string');
    }
  }
}

function handleStatus(value) {
  // Receive status from Arduino
 // const command = value;
 // if (!command) return;
 console.log(value)
  runCmd(value);

   if (commandCharacteristic && myBLE.isConnected()) {
    myBLE.write(commandCharacteristic, String(currentline));
  }
  
}

function handleNotifications(value) {
  // This function is called automatically whenever Arduino sends new data
  number_check_2 = value;
  console.log(value);
    runCmd(value);

}

let code = `
	src(s0).out()
`;


let currentline = "";

let change_flag1 = 0;
let change_flag2 = 0;
let currentO = 0;
let change_flag = 0;
let allO = [

    [
        ["noise", 1,0.1,0.01],
        ["blend", ["src","o0"], 0.],
        ["out", "o0"]
    ],

    [
        ["src","o0"],
        ["blend", ["src","o1"], 0.],
        ["out","o1"]
    ],

    [
        ["src","o1"],
        ["blend", ["src","o2"], 0.],
        ["out","o2"]
    ]

];

let codeData = allO[currentO];


let d = localStorage.getItem("save");

function setup_iframe(){
        frame.srcdoc = `
        <style>
    * {
        padding: 0;
        margin: 0;
        overflow: hidden;
    }

    html,
    body {
        height: 100vh;
        width: 100vw;
    }
    canvas{
    display:block;
    width: 100%;
    height: 100%;}
    
        </style>

        <body>
        <canvas id="canvas"></canvas>
        </body>
        <script src="./lib/hydra.js"></script>

        <script>
        const canvas = document.getElementById('canvas');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
            const h = new Hydra({
            canvas:document.getElementById('canvas'),
            autoLoop: true
            });

            Object.assign(window,h.synth);

                        window.pot4Value = 1;
                        window.pot3Value = 1;
                        window.pot2Value = 1;
                        window.pot1Value = 1;
                        window.gyro1Value = 1;
                        window.gyro2Value = 1;


            window.h = h;

            </script>

        <script src="https://cdn.jsdelivr.net/gh/geikha/hyper-hydra@latest/hydra-blend.js"></script>

        <script>
            window.executeCode = function(codeString){
            eval(codeString);
            }
            </script>
        `;

}



let compile_node = (node) => {
    if (!Array.isArray(node)) throw new Error("should be an array");
    if (node.length === 0) throw new Error("empty node");
    if (typeof node[0] !== "string"){
        throw new Error("needs to be type string");
    }

    let function_name = node[0];

    let textcode = node.slice(1).map(compile_param).join(",");

    return function_name + "(" + textcode + ")";

}

let compile_param = (param) => {
    if (typeof param == "number") {
        return String(param);
    } 

    if (typeof param == "string") return param;

    if (Array.isArray(param)) {
        if (Array.isArray(param[0])) return compile_chain(param);
        else return compile_node(param);
    };

    throw new Error("wrong param type" + typeof param);

}

let compile_chain = (chain) => {
    if (!Array.isArray(chain)) throw new Error("should be array");
    return chain.map(compile_node).join(".");
}


const src = new Set(["noise","osc","shape","gradient","voronoi", "solid", "s0", "o0", "o1","o2", "src"]);
const out = new Set(["out"]);
const color_effect = new Set(["colorama","invert","hue","thresh","luma","saturate","contrast","brightness","scale","repeat","rotate", "scrollX", "scrollY", "kaleid","invert"]);
const transform_effect = new Set(["scale","repeat","rotate", "scrollX", "scrollY", "kaleid"]);
const modulate = new Set(["modulate", "modulateScale", "modulateRotate", "modulateRepeat", "modulateKaleid", "modulateScrollY", "modulateScrollX", "modulatePixelate"])
const blend = new Set(["diff", "blend", "mult", "add", "sub","linearBurn","colorBurn","colorDodge","linearDodge","vividLight","difference",
    "softLight","hardLight","pinLight","hardMix","exclusion","difference","glow","linearLight","reflect","screen",
"darken","lighten","screen","overlay"
])
const number = new Set(["number"]);
const system = new Set(["system"]);
const vrbls = new Set(["1","2","3","4","5","6","7","U","V","W","X","Y","Z"]);
let itemtype = (item) => {
	if (typeof item === "number") return "number"; 
    if (out.has(item[0])) return "out";
	if (Array.isArray(item[0])) return "src";   // ← chained src
    if (src.has(item[0])) return "src";
    if (color_effect.has(item[0])) return "effect";
    if (transform_effect.has(item[0])) return "effect";
    if (modulate.has(item[0])) return "modulate";
    if (blend.has(item[0])) return "blend";
	if (number.has(item[0])) return "number"; 
	if (system.has(item[0])) return "system";
    if (vrbls.has(item[0])) return "variable";
    return "modulate";
};




let hydra_code = compile_chain(codeData);


function update_page() {
    let initCode = `
    W = () => window.pot1Value;
    X = () => window.pot2Value;
    Y = () => window.pot3Value;
    Z = () => window.pot4Value;
    U = () => window.gyro1Value;
    V = () => window.gyro2Value;



    s0.initCam(0);
    setResolution(1920,1080);`
            console.log("allO before compile:", JSON.stringify(allO, null, 2));

    let code0 = compile_chain(allO[0]);
    let code1 = compile_chain(allO[1]);
    let code2 = compile_chain(allO[2]);
    let codeString = initCode + "\n" + code0 + "\n" + code1 + "\n" + code2 + "\n" + "render(o2);"
    // console.log(code);
    frame.contentWindow.executeCode(codeString);
    updateUI(codeData);

    // console.log(code);
    localStorage.setItem("save", JSON.stringify(allO));
    codeEl.innerHTML = `<pre>${codeString}</pre>`;
}


setup_iframe();
document.body.classList.add(`out${currentO}`);
setTimeout(() => { update_page(); },500)
// update_page();

function updateUI(data = codeData) {
    let d = [".dawg"];

    data.forEach((fn, fnI) => {
        d.push(defaultrenderer(fn, fnI, []));
    });

    interfaceEl.innerHTML = "";
    interfaceEl.appendChild(dom(d));
    document.querySelector(".dawg").style.display = 
        change_flag1 ? "none" : "flex";
    highlight();


}

let format_number = (n) => {
    if (Number.isInteger(n)) return String(n);
    return parseFloat(n.toPrecision(12)).toString();
}

let defaultrenderer = (el, i, a, prefix = "") => {
    // console.log("Rendering:", el);
    if (Array.isArray(el)){
        if (Array.isArray(el[0])){
            return renderchain(el, a.concat([i]));
        }

     else {
        return arrayui(el, a.concat([i]));
    }
}
    // return arrayui(el, a.concat([i]));
    else if (typeof el == "string") return ["span.string", selected(a, i), prefix + el];
    else if (typeof el == "number") {
        return ["span.number", selected(a, i), (prefix + format_number(el) + "")];
    } else console.error(el);
};

let selected = (address, i) => {
    let addy = [...address];
    if (i != undefined) addy.push(i);
    let addy_str = addy.join("-");
    return {
        address: addy_str,
        // selected: addy_str == cursor.value().join("-"),
        onclick: (e) => {
            e.stopImmediatePropagation();
            e.stopPropagation();
            cursor.next([...addy]);
        },
    };
};

let renderchain = (chain,addy) => {
    let stuff = [".chain", { address: addy.join("-")}];
    chain.forEach((fn, fnI) => {
        // if (fnI > 0 ) stuff.push(["span.dot]);
        stuff.push(arrayui(fn, addy.concat([fnI])));
    });
    return stuff;
}

let arrayui = (item, addy) => {

    let stuff = [".fn", selected(addy)];

    stuff.push(["span.function", item[0]]);
    stuff.push(["span.funcopen", "("]);

    item.slice(1).forEach((param, i) => {
        // let isLast = i === item.length - 2;
        let prefix = (i > 0 ) ? ", " : "";
        // if (i>0) stuff.push(["span.comma",","]);
        stuff.push(defaultrenderer(param, i + 1, addy, prefix));
    });

    stuff.push(["span.paren",")"]);
    return stuff;
};


let cursor = reactive([0]);
// cursor.between = false;

let highlight = () => {
    let v = cursor.value();
    document.querySelectorAll("*[selected ='true']").forEach(el => 
        el.setAttribute("selected","false")
    );
           
    
    let selectedEl = document.querySelector(`*[address='${v.join("-")}']`);
    if (selectedEl){
        
                selectedEl.setAttribute("selected", "true");
            selectedEl.scrollIntoView({ block: "center", behavior: "smooth" });
           currentline = selectedEl.textContent;
            
    }
    
};

cursor.subscribe((v) => {
    let selected = document.querySelector("*[selected='true']");
    if (selected) selected.setAttribute("selected", "false");

    
        selected = document.querySelector(`*[address='${v.join("-")}']`);
        if (selected) {
            selected.setAttribute("selected", "true");
            selected.scrollIntoView({ block: "center", behavior: "smooth" });
          currentline = selected.textContent;

        }

});


let getcurrentref = () => {
    let curse = cursor.value();
    if (curse.length == 1) return [codeData, curse[0]];

    let refaddress = curse.slice(0, -1);
    let refindex = cursor.value()[cursor.value().length - 1];
    let ref = getref(refaddress, codeData);
    return [ref, refindex];
};

let getref = (address, arr) => {
    let copy = [...address];
    let index = copy.shift();
    if (copy.length == 0) return arr[index];
    return getref(copy, arr[index]);
};

cursor.goNext = (out = false) => {
    let [ref, refindex] = getcurrentref();

    if (cursor.value().length === 1){
        const out_index = codeData.findIndex(item => Array.isArray(item) && item[0] === "out");
        const max_index = out_index - 1;
        if (refindex >= max_index) return;
    }

    if (refindex < ref.length - 1) {
        cursor.next((e) => (e[e.length - 1] += 1, e));
        let [ref, refindex] = getcurrentref();
        if (out && Array.isArray(ref[refindex])) {
            let notdone = true;
            while (notdone) {
                cursor.next((e) => (e.push(1), e));
                ref = getcurrentref()[0];
                refindex = getcurrentref()[1];

                if (!Array.isArray(ref[refindex])) notdone = false;
            }
        }
    } else if (out) (cursor.goUp(), cursor.goNext(true));
};
cursor.goPrev = (out = false) => {
    let [_, refindex] = getcurrentref();
    let isNested;
    if (cursor.value().length > 1){
        isNested = 1;
    }

    else  {
        isNested = 0;
    }

    if (refindex > isNested) {
        cursor.next((e) => (e[e.length - 1] -= 1, e));

        let [ref, refindex] = getcurrentref();
        if (out && Array.isArray(ref[refindex])) {
            let notdone = true;

            while (notdone) {
                cursor.next((e) => (e.push(ref[refindex].length - 1), e));
                ref = getcurrentref()[0];
                refindex = getcurrentref()[1];

                if (!Array.isArray(ref[refindex])) notdone = false;
            }
        }
    } else if (out) (cursor.goUp(), cursor.goPrev(true));
    else cursor.goUp();
};

cursor.goUp = () => {
    if (cursor.value().length > 1) cursor.next((e) => (e.pop(), e));
};

let keys = {

//srcs
"HE": ["modulate", ["src", "o0"],[-.25,.25]],
"HJ": ["modulateScale", ["src", "o0"], [-0.2,0.5]],
"HC": ["modulateRepeat", ["src", "o0"],[1,5],[1,1]],
"HK": ["modulateScrollX", ["src", "o0"],[-.5,.5],[-.25,.25]],
"HB": ["modulateScrollY", ["src", "o0"],[-.5,.5],[-.25,.25]],
"HG": ["modulateKaleid", ["src", "o0"], [0.1,20]],
"HF": ["modulatePixelate", ["src", "o0"], [-100,100],[-100,100]],

//blends
"BH": ["blend", ["src", "o0"],[0.25,0.95]],
"LE": ["mult", ["src", "o0"], [0.1,0.9]],
"LJ": ["diff", ["src", "o0"],[0.1,0.9]],
"LC": ["sub", ["src", "o0"], [0.1,0.9]],
"LK": ["add", ["src", "o0"], [0.1,0.9]],
"LB": ["linearBurn", ["src","o0"],[0.1,0.9]],
"LG":["colorBurn", ["src","o0"],[0.1,0.9]],
"LF":["colorDodge", ["src","o0"],[0.1,0.9]],
"AG":["linearDodge", ["src","o0"],[0.1,0.9]],
"AF":["vividLight", ["src","o0"],[0.1,0.9]],
"AH":["difference", ["src","o0"],[0.1,0.9]],

"AE": ["softLight", ["src", "o0"], [0.1,0.9]],
"AJ": ["hardLight", ["src", "o0"],[0.1,0.9]],
"AC": ["pinLight", ["src", "o0"], [0.1,0.9]],
"AK": ["hardMix", ["src", "o0"], [0.1,0.9]],
"AB": ["exclusion", ["src","o0"],[0.1,0.9]],
"KB":["difference", ["src","o0"],[0.1,0.9]],
"KJ":["glow", ["src","o0"],[0.1,0.9]],
"KC":["linearLight", ["src","o0"],[0.1,0.9]],
"KE":["reflect", ["src","o0"],[0.1,0.9]],
"KH":["screen", ["src","o0"],[0.1,0.9]],

"KG": ["darken", ["src", "o0"], [0.1,0.9]],
"KF": ["lighten", ["src", "o0"],[0.1,0.9]],
"KI": ["screen", ["src", "o0"], [0.1,0.9]],
"KD": ["overlay", ["src", "o0"], [0.1,0.9]],



//to do: separate by transforms or color
//effects
"EG" : ["kaleid", [0.1,30]],
"EH": ["colorama", [-1,1]],
"EJ": ["scale", [-1.5,1.5], [-1.5,1.5]],
"EC": ["repeat", [1,6],[1,1]],
"EJ": ["rotate", [0,0.1],[-0.25,0.25]],
"EB": ["scrollY",[-0.5,0.5],[-0.3,0.3]],
"EK": ["scrollX",[-0.5,0.5],[-0.3,0.3]],
"CF": ["hue", [0,1]],
"CE": ["thresh", [0.4,0.6]],
// "CB": ["luma", [0.4,0.6]],
"CG": ["saturate", [1,1.25]],
"CH": ["contrast", [1,1.25]],
"CA": ["brightness", [0,0.1]],
"CD": ["invert",[1,1]],


//srcs
"JH":["noise", [0,7],[-0.1,0.1]],
"JE": ["osc", [0,2], [-0.25,0.25], [-10,10]],
"JC": ["shape", [0,20], [0.1,0.4], [0.01,0.1]],
"JF": ["src", "o2"],
"JK": ["src", "s0"],
"JG": ["src","o1"],
"JB": ["src","o0"],
"JI": ["voronoi", [0,10],[0,2],[0,7]],

"GE": ["number", 0.1],
"GH": ["number", -0.1],
"GC": ["number", 1.],
"GJ": ["number", -1.],
"GB": ["number", 10.],
"GK": ["number", -10.],
"GF": ["number", 0.],
// "I": ["number",0.01],
"D": ["number", 0.02],
// "LC": ["src","s1"],
"W" : ["W"],
"X" : ["X"],
"Y" : ["Y"],
"Z" : ["Z"],
"U" : ["U"],
"V" : ["V"],
"1" : ["1"],
"2" : ["2"],
"3" : ["3"],
"4" : ["4"],
"5" : ["5"],
"6" : ["6"],




//numbers


"B": ["system", "deleteline"],
"M": ["system", "hidecode"]


};

const random_range = (min,max) => Math.round((Math.random() * (max - min) + min)*100)/100;

const random_param = (item) => {
    if (item[0] === "number"){
        return [...item];
    }
    const randomized = [...item];
    for (let i=1; i<randomized.length; i++){
        const param = randomized[i];

        if (Array.isArray(param) && param.length === 2 && typeof param[0] === 'number' && typeof param[1] === 'number' &&
        !Array.isArray(param[0])){
            randomized[i] = random_range(param[0],param[1]);
        }
        else if (Array.isArray(param)){
            randomized[i] = random_param(param);
        }
    }
    return randomized;

}

function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}

const correct_src = (item, pageIndex) =>{
    if (!item) return item;
    const src_options_1 = [
        ["noise", [0,3],[-0.1,0.1]],
["osc", [0,2], [-0.25,0.25], [-10,10]],
["src", "s0"],
["voronoi", [0,10],[0,2],[0,7]],
["src","o0"]

]

const src_options_2 = [
["src", "o2"],
["src", "s0"],
["src","o1"],
["src","o0"]
]
    const ismod = modulate.has(item[0]);
    const isblend = blend.has(item[0]);
    const randindex = getRandomInt(4);
    const randindex2 = getRandomInt(5);


    if (ismod && Array.isArray(item[1]) && item[1][0] === "src"){
        const src = src_options_1[randindex2];
        return [item[0], src, ...item.slice(2)];
    }
    else if (isblend && Array.isArray(item[1]) && item[1][0] === "src"){
        const src = src_options_2[randindex];
        return [item[0], src, ...item.slice(2)];
    }
    return item;
}

let buffer;
let port = undefined;
let cmd = "";
let port_connected = false;


let runCmd = (keystroke) => {
    // console.log(keystroke);
    let cmd = JSON.parse(keystroke);
    let item = keys[cmd.KEY];
    // console.log(cmd.KEY);
    let [cur, curI] = getcurrentref();

      const key = String(cmd.KEY);
    // change_flag = 1;
    // const ismod_orblend = modulate.has(item[0]) 
    if (!/^[a-zA-Z]/.test(cmd.KEY) && (typeof cur[curI] !== "number")) {
   // code       
    // if (typeof cur[curI] !== 'number' || cur[curI] !== "X") return;
    if (key.startsWith("4")&& key.length>1){
        // const pot_val4 = Number(key.slice(1));
        console.log("potval4:");

    frame.contentWindow.pot4Value = Number(key.slice(1));

        // console.log(pot_val4);
    }
    else if (key.startsWith("3")&& key.length>1){
        // const pot_val4 = Number(key.slice(1));
        console.log("potval3:");

    frame.contentWindow.pot3Value = Number(key.slice(1));

        // console.log(pot_val4);
    }
        else if (key.startsWith("2")&& key.length>1){
        // const pot_val4 = Number(key.slice(1));
        console.log("potval2:");

    frame.contentWindow.pot2Value = Number(key.slice(1));

        // console.log(pot_val4);
    }
        else if (key.startsWith("1")&& key.length>1){
        // const pot_val4 = Number(key.slice(1));
        console.log("potval1:");

    frame.contentWindow.pot1Value = Number(key.slice(1));

        // console.log(pot_val4);
    }

             else if (key.startsWith("5")&& key.length>1){
            // const pot_val4 = Number(key.slice(1));
            console.log("gyro1val:");


                 frame.contentWindow.gyro1Value = Number(key.slice(1));

            // console.log(pot_val4);
        }   

             else if (key.startsWith("6")&& key.length>1){
            // const pot_val4 = Number(key.slice(1));
            // console.log("potval1:");

            console.log("gyro2val:");

            frame.contentWindow.gyro2Value = Number(key.slice(1));

            // console.log(pot_val4);
        }   
    // else {
    //     cur[curI] = Number(cmd.KEY);
    //     updateUI();
    //     update_page();

    // }
}

       if (!/^[a-zA-Z]/.test(cmd.KEY) && typeof cur[curI] === "number") {
   
               if (key.startsWith("4")&& key.length>1){
        // const pot_val4 = Number(key.slice(1));
        // console.log("potval4:");

        cur[curI] = "Z";
        updateUI();
        update_page();
            // console.log(pot_val4);
        }
        else if (key.startsWith("3")&& key.length>1){
            // const pot_val4 = Number(key.slice(1));
            // console.log("potval3:");

                cur[curI] = "Y";
                updateUI();
                update_page();
            // console.log(pot_val4);
        }
            else if (key.startsWith("2")&& key.length>1){
            // const pot_val4 = Number(key.slice(1));
            // console.log("potval2:");

                cur[curI] = "X";
        updateUI();
        update_page();

            // console.log(pot_val4);
        }
            else if (key.startsWith("1")&& key.length>1){
            // const pot_val4 = Number(key.slice(1));
            // console.log("potval1:");


                cur[curI] = "W";
        updateUI();
        update_page();
            // console.log(pot_val4);
        }   

         else if (key.startsWith("5")&& key.length>1){
            // const pot_val4 = Number(key.slice(1));
            // console.log("potval1:");


                cur[curI] = "U";
        updateUI();
        update_page();
                    frame.contentWindow.gyro1Value = Number(key.slice(1));

            // console.log(pot_val4);
        }   

             else if (key.startsWith("6")&& key.length>1){
            // const pot_val4 = Number(key.slice(1));
            // console.log("potval1:");


                cur[curI] = "V";
        updateUI();
        update_page();
                    frame.contentWindow.gyro2Value = Number(key.slice(1));

            // console.log(pot_val4);
        }   
}

    

  
    //if (cmd.KEY2){
    if (cmd.KEY == "A"){
        //obs keyboard stuff
    }
    if (cmd.KEY == "L"){
        //obs keyboard stuff
    }
    if (cmd.KEY == "K") {
    cursor.goNext();
    }

    if (cmd.KEY == "J"){
        cursor.goPrev();
    }

    if (cmd.KEY == "G"){
        cursor.goUp();
    }
    
    if (cmd.KEY == "F"){
        if (Array.isArray(cur[curI])) {
        // const hasnest = cur[curI].slice(1).some(param => Array.isArray(param));
        const hasparams = cur[curI].length > 1;
        const srcorout = cur[curI][0] === "src" || cur[curI][0]  === "out";
        if (hasparams && !srcorout){
        cursor.next((a) => (a.push(1), a));
        updateUI();
        }
    }


 
    }


        if (cmd.KEY == "C"){
            update_page();
    }
    
   else if (cmd.KEY == "H"){
            currentO = (currentO - 1 + 3) % 3;

        // document.documentElement.style.setProperty('--currentO', `'${currentO}'`);
        document.body.classList.remove('out0','out1','out2');
        document.body.classList.add(`out${currentO}`);
        codeData = allO[currentO];
        cursor.next(()=>[0]);
        updateUI();
        update_page();
    }

    else if (cmd.KEY == "E"){
                currentO = (currentO + 1) % 3;

        document.body.classList.remove('out0','out1','out2');
        document.body.classList.add(`out${currentO}`);
        codeData = allO[currentO];
        cursor.next(()=>[0]);
        updateUI();
        update_page();
    }

    else {
        updateUI();
    }

    


    function number_change(){

        if (typeof cur[curI] !== 'number') return;
        if (cmd.KEY == "GE"){

            cur[curI] += .1;
            updateUI();
        
    }

        if (cmd.KEY == "GH"){
            cur[curI] += -.1;
            updateUI();
        
    }

        if (cmd.KEY == "GC"){
    
            cur[curI] += 1.;
            updateUI();
    
    }

        if (cmd.KEY == "GJ"){

            cur[curI] += -1.;
            updateUI();

    }

        if (cmd.KEY == "GB"){

            cur[curI] *= 10;
            updateUI();
        
    }

        if (cmd.KEY == "GK"){

            cur[curI] *= 0.1;
            updateUI();

    }

    if (cmd.KEY == "GF"){

            cur[curI] = 0.;
            updateUI();

    }


    if (cmd.KEY == "D"){
        cur[curI] = (Math.random()*2.) -1.;
    }

    }

    if(item){

    let sel_type = itemtype(cur[curI]);
    let cmd_type = itemtype(item);

 

    // if(cursor.value().length == 1){

        if (cmd.KEY == "B"){
            if (sel_type !== "src" && sel_type !=="number" && sel_type !== "out"){
            if (Array.isArray(cur)) {
                if (itemtype(item) !== "src" ){
                buffer = cur[curI];
                cur.splice(curI, 1);
                let address = cursor.value();
                let new_address = [];
                for (let i=0; i<address.length;i++){
                    new_address.push(address[i]);
                }

                let last_address_index = new_address.length -1;

                if (cur.length === 0){
                    new_address.pop();
                    cursor.next(new_address);
                }

                else{
                    if (new_address[last_address_index] >= cur.length){
                        new_address[last_address_index] = cur.length -1;
                    }

                    cursor.next(new_address);
                }

                updateUI();


            }
        }
        }
        }

          if (cmd.KEY == "M"){
          //  interfaceEl
          if (change_flag1 == 0){
           document.querySelector(".dawg").style.display = "none";
           change_flag1 = 1;
          }
          else {
            document.querySelector(".dawg").style.display = "flex";
            change_flag1 = 0;
          }
          
        }

        if (sel_type === "src"){
            if (cmd_type === "src")
            {	
                const verify_src = (currentO === 1 || currentO === 2) && cursor.value().length === 1 && curI === 0
            
                    if (!verify_src){

                    cur[curI] = random_param(correct_src(item,currentO));
                    updateUI();
                    }
                //replace the existing src with this new one
            }
            else if (cmd_type === "modulate" || cmd_type === "effect" || cmd_type === "blend" ){
                if (cursor.value().length === 1){
                    codeData.splice(curI + 1, 0, random_param(correct_src(item,currentO)));
                    updateUI;
                    cursor.goNext();
                }
              
                else {
              /*      if(Array.isArray(cur[0])){
                        cur.splice(curI+1,0,random_param(correct_src(item,currentO)));
                    }*/
                    if (Array.isArray(cur[curI][0])){
                        cur[curI].push(random_param(correct_src(item,currentO)));
                    }
                    else {
                        cur[curI] = [[...cur[curI]],random_param(correct_src(item,currentO))];
                    }
                                // cursor.next(a => [...a, 0]);

                }

                updateUI();
                //add the modulate or effect function to the next line
            }
            else if (cmd_type === "number"){
                //go inside the src and highlight the first parameter (and apply that number change +.1 or whatever)

                if (cur[curI][0] !== "src" && cur[curI][0] !== "out"){

                if (cur[curI].length > 1) {
            cursor.next(a => [...a, 1]);       
            [cur, curI] = getcurrentref();   
            number_change();
                }

            }
            else {
            //do nothing i guess
            }}
            else {
                
            }
        }

        else if (sel_type === "modulate"){
            if (cmd_type === "src")
            {
                let cmd_mod = [...cur[curI]];
                cmd_mod[1] = random_param(correct_src(item,currentO));
                codeData.splice(curI + 1, 0, cmd_mod);
                updateUI();
                cursor.goNext();
                //duplicate the sel_type modulate
                // replace sel_type src with cmd_type src as it's first parameter, add it to next line
            }

            else if (cmd_type === "modulate"){
                //replace the sel_type modulate with the cmd_type modulate
                // cur[curI] =random_param(correct_src(item,currentO));
                ///actually just add it onto the next line
                codeData.splice(curI + 1, 0, random_param(correct_src(item,currentO)));
                updateUI();
                cursor.goNext();
            }

            else if (cmd_type === "effect" || cmd_type === "blend"){
                //add the default cmd_type effect to the next line

            codeData.splice(curI + 1, 0, random_param(correct_src(item,currentO)));
            updateUI();
            cursor.goNext();
            }

            else if (cmd_type === "number"){

            cursor.next(a => [...a, 2]);       
            [cur, curI] = getcurrentref();   
            number_change();

                //go inside the src and highlight the 2nd parameter (and apply that number change +.1 or whatever)
                //2nd because the first parameter will always be a src
            }
            else {
            //do nothing i guess
            }
        }

        else if (sel_type === "blend"){
            if (cmd_type === "src")
            {
                let cmd_mod = [...cur[curI]];
                cmd_mod[1] = random_param(correct_src(item,currentO));
                codeData.splice(curI + 1, 0, cmd_mod);
                updateUI();
                cursor.goNext();
                //duplicate the sel_type modulate
                // replace sel_type src with cmd_type src as it's first parameter, add it to next line
            }

            else if (cmd_type === "blend"){
                //replace the sel_type modulate with the cmd_type modulate
                // cur[curI] =random_param(correct_src(item,currentO));
                codeData.splice(curI + 1, 0, random_param(correct_src(item,currentO)));
                updateUI();
                cursor.goNext();
            }

            else if (cmd_type === "effect" || cmd_type === "modulate"){
                //add the default cmd_type effect to the next line

            codeData.splice(curI + 1, 0, random_param(correct_src(item,currentO)));
            updateUI();
            cursor.goNext();
            }

            else if (cmd_type === "number"){

            cursor.next(a => [...a, 2]);       
            [cur, curI] = getcurrentref();   
            number_change();

                //go inside the src and highlight the 2nd parameter (and apply that number change +.1 or whatever)
                //2nd because the first parameter will always be a src
            }
            else {
            //do nothing i guess
            }
        }

        else if (sel_type === "effect"){
            if (cmd_type === "src")
            {	
                //ignore for now
                //later: select a random modulate function with the cmd_type src as the first parameter to the next line?
            }

            else if (cmd_type === "modulate" || cmd_type === "blend"){
                //add default cmd_type modulate to the next line

            codeData.splice(curI + 1, 0, random_param(correct_src(item,currentO)));
            updateUI();
            cursor.goNext();
            }

            else if (cmd_type === "effect"){
                //add the default cmd_type effect to the next line

            codeData.splice(curI + 1, 0, random_param(correct_src(item,currentO)));
            updateUI();
            cursor.goNext();
            }

            else if (cmd_type === "number"){
                //go inside the sel_type effect and highlight first parameter, apply number change to it 
            cursor.next(a => [...a, 1]);       
            [cur, curI] = getcurrentref();   
            number_change();

            }
            else {
            //do nothing i guess
            }
        }	

        else if (sel_type === "variable"){
            if (cmd_type === "variable"){
                if (item[0] === "1"){
                    cur[curI] = "W";
                    updateUI();
                    update_page();
                    frame.contentWindow.pot1Value = Number(key.slice(1));
                }
                                if (item[0] === "2"){
                    cur[curI] = "X";
                    updateUI();
                    update_page();
                    frame.contentWindow.pot2Value = Number(key.slice(1));
                }

                                if (item[0] === "3"){
                    cur[curI] = "Y";
                    updateUI();
                    update_page();
                    frame.contentWindow.pot2Value = Number(key.slice(1));
                }
                                if (item[0] === "4"){
                    cur[curI] = "Z";
                    updateUI();
                    update_page();
                    frame.contentWindow.pot3Value = Number(key.slice(1));
                }
                                if (item[0] === "5"){
                    cur[curI] = "U";
                    updateUI();
                    update_page();
                    frame.contentWindow.gyro1Value = Number(key.slice(1));
                }

                                if (item[0] === "6"){
                    cur[curI] = "V";
                    updateUI();
                    update_page();
                    frame.contentWindow.gyro2Value = Number(key.slice(1));
                }
            }

           else if (cmd_type === "number"){
                cur[curI] = 1;
                number_change();
            }
            else {

            }

        }


        else if (sel_type === "number" && cmd_type !== "variable"){

    
            number_change();
              

        }	

        else if (sel_type === "out"){
            if (cmd_type === "src"){

            }
            else {

            }
        }
    }

};

document.onkeydown = async (e) => {
    if (e.key == "Q") {
        // if (!port_connected) {
        //      initialize_port();
        // }
        connectToBLE();

    }
};


