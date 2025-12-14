import { Component } from '@wonderlandengine/api';

export class SimpleGrab extends Component {
    static TypeName = 'simple-grab';

    start() {
        // Get the cursor-target component so we can listen for clicks
        const target = this.object.getComponent('cursor-target');
        if (target) {
            // When clicked, run the grab function
            target.onDown.add(this.grab.bind(this));
        }
    }

    grab(object, cursor) {
        console.log("Grab Event Triggered!");

        // 'cursor' is the component (the laser). 
        // 'cursor.object' is the actual hand/controller.
        if(cursor) {
            // FIXED LINE: Use direct assignment for WLE 1.0+
            this.object.parent = cursor.object; 
            
            // Snap position to the center of the hand
            this.object.setPositionLocal([0, 0, 0]);
            this.object.setRotationLocal([0, 0, 0, 1]);
        }
    }
}