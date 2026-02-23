import mongoose from 'mongoose';

const confessionSchema=new mongoose.Schema({
    secretcode:{type:String,required:true},
    userId:{type:String,required:true},
    text:{type:String,required:true},
    vibe:{type:String,required:true},
    reactions:{
        like:{type:Number,default:0},
        funny:{type:Number,default:0},
    },
    comments: [
    {
      type: String
    }
  ],
    createdAt:{type:Date,default: Date.now }
}
);

const Confession  = mongoose.model("Confession", confessionSchema);
export default Confession;