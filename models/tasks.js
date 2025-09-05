import mongoose from "mongoose";


const taskSchema = new mongoose.Schema({
    title: {    type: String, required: true},
    description: { type: String, required: true},
    completed: { type: Boolean, default: false}
});
const tasks = mongoose.model('tasks', taskSchema);
export default tasks;