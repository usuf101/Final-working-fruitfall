import { Component, Property, MeshComponent, PhysXComponent } from '@wonderlandengine/api';

export class VegetablesSpawner extends Component {
    static TypeName = 'vegetables-spawner';

    static Properties = {
        /*Banana*/
        BananaLeft: Property.mesh(),
        BananaRight: Property.mesh(),
        BananaMaterial: Property.material(),
        /*RedAppleSlice*/
        RedAppleLeft: Property.mesh(),
        RedAppleRight: Property.mesh(),
        RedAppleMaterial: Property.material(),
        /*CoconutSlice*/
        CoconutLeft: Property.mesh(),
        CoconutRight: Property.mesh(),
        CoconutMaterial: Property.material(),
        /*OrangeSlice*/
        OrangeLeft: Property.mesh(),
        OrangeRight: Property.mesh(),
        OrangeMaterial: Property.material(),
        /*PearSlice*/
        PearLeft: Property.mesh(),
        PearRight: Property.mesh(),
        PearMaterial: Property.material(),
        /*WatermelonSlice*/
        WatermelonLeft: Property.mesh(),
        WatermelonRight: Property.mesh(),
        WatermelonMaterial: Property.material(),
        /*TomatoSlice*/
        TomatoLeft: Property.mesh(),
        TomatoRight: Property.mesh(),
        TomatoMaterial: Property.material(),
        /*GreenApple*/
        GreenAppleLeft: Property.mesh(),
        GreenAppleRight: Property.mesh(),
        GreenAppleMaterial: Property.material(),
    };

    start() {
        // We wait for the Game Manager to call startSpawning()
        this.currentTimeout = null;
    }

    startSpawning() {
        // Prevent double starting
        if (this.currentTimeout) clearTimeout(this.currentTimeout);
        this.scheduleRandomSpawn();
    }

    stopSpawning() {
        if (this.currentTimeout) {
            clearTimeout(this.currentTimeout);
            this.currentTimeout = null;
        }
    }

    selectRandomVegetable() {
        const vegetableMeshesRight = [
            this.BananaRight, this.RedAppleRight, this.CoconutRight,
            this.OrangeRight, this.PearRight, this.WatermelonRight,
            this.TomatoRight, this.GreenAppleRight,
        ];
        const vegetableMeshesLeft = [
            this.BananaLeft, this.RedAppleLeft, this.CoconutLeft,
            this.OrangeLeft, this.PearLeft, this.WatermelonLeft,
            this.TomatoLeft, this.GreenAppleLeft,
        ];
        const vegetableMaterials = [
            this.BananaMaterial, this.RedAppleMaterial, this.CoconutMaterial,
            this.OrangeMaterial, this.PearMaterial, this.WatermelonMaterial,
            this.TomatoMaterial, this.GreenAppleMaterial,
        ];
        const vegetablePhysxExtents = [
            [0.36, 0.53, 0.25], // Banana
            [0.85, 0.25, 0.25], // RedApple
            [0.55, 0.5, 0.25], // Coconut
            [0.44, 0.4, 0.25], // Orange
            [0.4, 0.4, 0.25], // Pear
            [0.9, 0.5, 0.5],  // Watermelon
            [0.4, 0.4, 0.4],  // Tomato
            [0.85, 0.25, 0.25], // GreenApple
        ];

        const randomIndex = Math.floor(Math.random() * vegetableMaterials.length);

        this.vegetableMeshRight = vegetableMeshesRight[randomIndex];
        this.vegetableMeshLeft = vegetableMeshesLeft[randomIndex];
        this.vegetableMaterial = vegetableMaterials[randomIndex];
        this.vegetablePhysxExtent = vegetablePhysxExtents[randomIndex];
    }

    scheduleRandomSpawn() {
        const minSeconds = 2000;
        const maxSeconds = 5000;
        const randomSeconds = Math.floor(Math.random() * (maxSeconds - minSeconds + 1)) + minSeconds;

        const minForce = 300;
        const maxForce = 600;
        const randomForce = Math.floor(Math.random() * (maxForce - minForce + 1)) + minForce;

        const minTorque = -100;
        const maxTorque = 100;
        const randomTorque = Math.floor(Math.random() * (maxTorque - minTorque + 1)) + minTorque;

        /* Save the timeout ID so we can stop it later */
        this.currentTimeout = setTimeout(() => {
            this.spawn(randomForce, randomTorque);
            this.scheduleRandomSpawn();
        }, randomSeconds);
    }

    spawn(randomForce, randomTorque) {
        this.selectRandomVegetable();

        /* 1. Spawn Vegetable Object (Parent - Right Half) */
        const spawnedVegetable = this.engine.scene.addObject(this.object);
        spawnedVegetable.rotateAxisAngleDegObject([1, 0, 0], -90);

        const meshComp = spawnedVegetable.addComponent(MeshComponent);
        if (meshComp) {
            meshComp.mesh = this.vegetableMeshRight;
            meshComp.material = this.vegetableMaterial;
        }

        const physxComp = spawnedVegetable.addComponent(PhysXComponent, {
            shape: 3, 
            extents: this.vegetablePhysxExtent,
            gravity: true,
            kinematic: false,
            groupsMask: 128,
            blocksMask: 127,
        });

        /* 2. Create child object (Left Half) */
        const spawnedVegetableChild = this.engine.scene.addObject(spawnedVegetable);
        spawnedVegetableChild.rotateAxisAngleDegObject([0, 0, 1], 180);

        const childMeshComp = spawnedVegetableChild.addComponent(MeshComponent);
        if (childMeshComp) {
            childMeshComp.mesh = this.vegetableMeshLeft;
            childMeshComp.material = this.vegetableMaterial;
        }

        spawnedVegetableChild.addComponent(PhysXComponent, {
            shape: 3,
            extents: this.vegetablePhysxExtent,
            gravity: true,
            kinematic: true, 
            groupsMask: 128,
            blocksMask: 127,
        });

        /* Add Force */
        if (physxComp) {
            physxComp.addForce([0, randomForce, 0]);
            physxComp.addTorque([randomTorque, randomTorque, randomTorque]);
        }
    }
}