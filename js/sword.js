import { Component, Property, PhysXComponent } from '@wonderlandengine/api';

/**
 * sword
 */
export class Sword extends Component {
    static TypeName = 'sword';

    /** Properties that are configurable in the editor */
    static Properties = {
        param: Property.float(1.0),
        player: Property.object(),
        trailObj: Property.object(),
    };

    start() {
        /* Physx collision*/
        const physx = this.object.getComponent(PhysXComponent);
        console.log("Sword PhysX component:", physx); // DEBUG
        console.log("Player object linked:", this.player); // DEBUG
        if (physx) {
            physx.onCollision(this.onCollision.bind(this));
        }
    }

    onCollision(type, other) {
        console.log("COLLISION DETECTED!", type, other); // DEBUG

        if (!other || !other.object) {
            console.log("No other object in collision");
            return;
        }

        /* The sword hit the parent or child vegetable? Either case we want to control the child */
        const trail = this.trailObj?.getComponent('trail');
        if (trail) {
            trail.resetThreshhold = 0.5;
            setTimeout(() => {
                if (trail) trail.resetThreshhold = 0;
            }, 500);
        }

        let vegetableChild = other.object.children[0] || other.object;
        console.log("Vegetable child:", vegetableChild); // DEBUG

        if (vegetableChild) {
            /* Cut the vegetable, by unparenting it & adding force */
            const scale = new Float32Array(3);
            vegetableChild.getScalingWorld(scale);
            vegetableChild.parent = null;
            vegetableChild.setScalingWorld(scale);

            const childPhysX = vegetableChild.getComponent(PhysXComponent);
            if (childPhysX) {
                childPhysX.kinematic = false;
                childPhysX.addForce([-100, 0, -100]);
                console.log("Added force to vegetable"); // DEBUG
            }

            /* Add Score */
            console.log("Player object:", this.player); // DEBUG
            const playerComp = this.player?.getComponent('player');
            console.log("Player component:", playerComp); // DEBUG

            if (playerComp) {
                playerComp.increaseScore();
                console.log("Score increased!"); // DEBUG
            } else {
                console.error("ERROR: Player component not found! Make sure the 'player' property is linked in the editor.");
            }
        }
    }
}