import 'dotenv/config'
import mongoose from 'mongoose'
const schema=new mongoose.Schema({title:String,destination:String,state:String,category:String,days:Number,price:Number,rating:Number,image:String,description:String,highlights:[String],bestFor:[String]},{timestamps:true})
const Tour=mongoose.model('Tour',schema)
const data=[
{title:'Mountain mornings in Manali',destination:'Manali',state:'Himachal Pradesh',category:'Mountains',days:5,price:12999,rating:4.9,image:'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=85',description:'Slow down among pine forests, river valleys and snow-dusted Himalayan peaks.',highlights:['Solang Valley excursion','Old Manali cafés','River-side stay'],bestFor:['Adventure','Nature','Couples']},
{title:'The royal lanes of Jaipur',destination:'Jaipur',state:'Rajasthan',category:'Culture',days:3,price:8499,rating:4.8,image:'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=85',description:'Explore pink-hued streets, grand forts, colourful bazaars and Rajasthani food.',highlights:['Amber Fort','Hawa Mahal','Local food walk'],bestFor:['Culture','Family','Food']},
{title:'Backwaters & beaches of Kerala',destination:'Alleppey',state:'Kerala',category:'Relaxation',days:4,price:15999,rating:4.9,image:'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=85',description:'Cruise quiet canals, watch village life drift by and unwind in tropical greenery.',highlights:['Houseboat cruise','Coconut lagoon','Sunset beach'],bestFor:['Relaxation','Couples','Nature']},
{title:'A little slice of Goa',destination:'North Goa',state:'Goa',category:'Beaches',days:4,price:11999,rating:4.7,image:'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85',description:'Golden beaches, Portuguese streets, seafood shacks and laid-back sunsets.',highlights:['Beach hopping','Fontainhas walk','Sunset cruise'],bestFor:['Beaches','Friends','Food']},
{title:'Desert tales of Jaisalmer',destination:'Jaisalmer',state:'Rajasthan',category:'Adventure',days:3,price:9999,rating:4.8,image:'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=85',description:'Spend an unforgettable evening in the Thar with dunes, folk music and stars.',highlights:['Sam sand dunes','Desert camp','Golden Fort'],bestFor:['Adventure','Culture','Friends']},
{title:'Cloud-kissed Meghalaya',destination:'Shillong',state:'Meghalaya',category:'Nature',days:6,price:18999,rating:4.9,image:'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=85',description:'Discover misty hills, living root bridges and crystal-clear rivers in the Northeast.',highlights:['Living root bridge','Dawki river','Cherrapunji falls'],bestFor:['Nature','Adventure','Friends']}
]
await mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/wander_india')
await Tour.deleteMany({})
await Tour.insertMany(data)
console.log(`Seeded ${data.length} tours`)
await mongoose.disconnect()
