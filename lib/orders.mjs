const products = ['Running shoes','Water bottle','Hiking poles','Ski helmet','Yoga mat'];
const cities = ['Prague','Brno','Olomouc','Pilsen'];
const statuses = ['Delivered','Dispatched','Awaiting payment'];
const dates = [19,30,23,41,27,42,38,48,32,55,49,76].flatMap((n,i)=>Array.from({length:Math.round(n/2)},()=>i));
const rows = dates.map((period,index)=>{
    const product = (index*7+Math.floor(index/8))%5;
    const date = new Date(Date.UTC(2026,6+Math.floor(period/2),1+period%2*15+index%14));
    return {
        id:'S-'+(1001+index),date:date.toISOString().slice(0,10),
        category:['Running','Cycling','Hiking','Winter sports','Fitness'][product],
        subject:products[product],amount:[2290,360,1400,2900,640][product]*(1+index%3),
        location:cities[(index+Math.floor(index/7))%cities.length],
        status:statuses[Math.min(2,Math.floor(index%10/4))],detail:'Sample order',
    };
});
export const source = {orders:{rows,statuses,name:'Orders',records:'Orders',subject:'Product',statusLabel:'Status'}};
export const periods = Array.from({length:12},(_,i)=>rows.filter((_,index)=>dates[index]===i));
