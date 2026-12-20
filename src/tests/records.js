import {calendar,shift,categories,methods} from "@/data/preview"
import {key,empty} from "@/lib/finance-storage"
export function fixtures(today){
 return Array.from({length:20},(_,i)=>{
 const date=shift(today,-Math.max(i-1,0)),createdAt=date+(i===1?"T08:00:00.000Z":"T10:00:00.000Z")
 return Object.freeze({id:"55555555-aaaa-4444-9999-"+String(i).padStart(12,"0"),title:["Weekly groceries","Taxi","Lunch","Bicycle repair and replacement of the rear brake cables"][i]??"Rent "+i,description:i===0?"Vegetables and pantry staples":"",categoryId:categories[i%8].id,amountMinor:[12675,2250,3250][i]??500+i,paymentMethod:methods[(i+1)%4],currency:"ILS",date,createdAt,updatedAt:createdAt})
 })
}
export function seed(expenses=fixtures(calendar()),customCategories=[]){localStorage.setItem(key,JSON.stringify({...empty,expenses,customCategories}))}
export const stored=()=>JSON.parse(localStorage.getItem(key))