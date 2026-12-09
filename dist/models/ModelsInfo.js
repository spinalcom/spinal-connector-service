"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModelsInfo = void 0;
const spinal_core_connectorjs_1 = require("spinal-core-connectorjs");
const lodash = __importStar(require("lodash"));
/**
 * Represents a generic container for managing a list of models with change tracking and debounced modification date updates.
 *
 * @typeParam T - The type of model managed by this container, extending the base `Model` class.
 *
 * @remarks
 * - The class maintains a list of models and tracks the modification date.
 * - It provides methods to add, remove, and consume models, as well as to listen for changes.
 * - The modification date is updated in a debounced manner to avoid excessive updates.
 *
 * @example
 * ```typescript
 * const modelsInfo = new ModelsInfo<MyModel>();
 * await modelsInfo.addModel(new MyModel());
 * modelsInfo.listenToChange((models) => {
 *   console.log('Models changed:', models);
 * });
 * ```
 */
class ModelsInfo extends spinal_core_connectorjs_1.Model {
    constructor() {
        super();
        this.add_attr({
            modification_date: Date.now(),
            length: 0,
            data: new spinal_core_connectorjs_1.Ptr(new spinal_core_connectorjs_1.Lst())
        });
        this._debounceChange = lodash.debounce(() => this.modification_date.set(Date.now()), 1000);
    }
    async addModel(model) {
        const dataList = await this.getList();
        dataList.push(model);
        this.length.set(dataList.length);
        this._debounceChange();
        return this.length.get();
    }
    async removeModel(model) {
        const dataList = await this.getList();
        dataList.remove(model);
        this.length.set(dataList.length);
        return this.length.get();
    }
    async getList() {
        return new Promise((resolve) => {
            this.data.load((discoverList) => resolve(discoverList));
        });
    }
    async consumeModels() {
        const dataList = await this.getList();
        const arr = Array.from(dataList);
        this.length.set(0);
        dataList.clear();
        return arr;
    }
    listenToChange(callback) {
        this.modification_date.bind(async () => {
            const dataList = await this.getList();
            const arr = Array.from(dataList);
            callback(arr);
        });
    }
}
exports.ModelsInfo = ModelsInfo;
spinal_core_connectorjs_1.spinalCore.register_models([ModelsInfo]);
exports.default = ModelsInfo;
//# sourceMappingURL=ModelsInfo.js.map