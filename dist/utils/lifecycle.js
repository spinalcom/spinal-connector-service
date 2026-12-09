"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOrganConfig = getOrganConfig;
exports.createOrganConfigFile = createOrganConfigFile;
exports.getOrganDeviceNode = getOrganDeviceNode;
exports.findDevices = findDevices;
exports.getDeviceListener = getDeviceListener;
exports._compareDeviceListeners = _compareDeviceListeners;
const models_1 = require("../models");
const constants_1 = require("./constants");
const spinal_core_connectorjs_1 = require("spinal-core-connectorjs");
const spinal_model_bmsnetwork_1 = require("spinal-model-bmsnetwork");
// import * as pm2 from "pm2";
function getOrganConfig(spinalConnection, filePath) {
    return new Promise((resolve) => {
        const { folderPath, fileName } = getFileInfoByPath(filePath);
        spinalConnection.load_or_make_dir(`${folderPath}`, async (directory) => {
            for (let index = 0; index < directory.length; index++) {
                const element = directory[index];
                const elementName = element.name.get().toLowerCase();
                if (elementName === fileName.toLowerCase() || elementName === `${fileName}.conf`.toLowerCase()) {
                    const organ = await loadConfigModel(element);
                    return resolve(organ);
                }
            }
            resolve(null);
        });
    });
}
function createOrganConfigFile(spinalConnection, organInfo) {
    return new Promise((resolve, reject) => {
        if (!organInfo.name)
            return reject(new Error("Organ name is required"));
        if (!organInfo.type)
            organInfo.type = constants_1.DEFAULT_ORGAN_TYPE;
        if (!organInfo.path)
            organInfo.path = `${constants_1.DEFAULT_PATH}/${organInfo.name}`;
        if (!organInfo.model)
            organInfo.model = new models_1.SpinalOrganModel(organInfo.name, organInfo.type);
        let { folderPath, fileName } = getFileInfoByPath(organInfo.path);
        if (fileName.toLowerCase().endsWith(".conf"))
            fileName = fileName.replace(/\.conf$/i, ""); // Remove .conf extension if present
        spinalConnection.load_or_make_dir(`${folderPath}`, async (directory) => {
            const file = new spinal_core_connectorjs_1.File(`${fileName}.conf`.toLowerCase(), organInfo.model, undefined);
            directory.push(file);
            return resolve(organInfo.model);
        });
    });
}
async function getOrganDeviceNode(organ) {
    const nodeRefs = await organ.getAllReferences();
    const promises = Object.keys(nodeRefs).map(async (contextId) => {
        const node = nodeRefs[contextId];
        const devices = await findDevices(node);
        return [contextId, devices];
    });
    const results = await Promise.all(promises);
    return Object.fromEntries(results);
}
async function findDevices(parentNode) {
    const relations = [spinal_model_bmsnetwork_1.SpinalBmsNetwork.relationName, spinal_model_bmsnetwork_1.SpinalBmsDevice.relationName];
    const queue = [parentNode];
    const devices = [];
    while (queue.length > 0) {
        const node = queue.shift();
        const children = await node.getChildren(relations);
        for (const child of children) {
            if (child.getType().get() === spinal_model_bmsnetwork_1.SpinalBmsDevice.nodeTypeName) {
                devices.push(child);
                continue;
            }
            queue.push(child);
        }
    }
    return devices;
}
async function getDeviceListener(devices) {
    const obj = {};
    const promises = devices.map(async (device) => {
        var _a;
        const listener = await ((_a = device.info.listener) === null || _a === void 0 ? void 0 : _a.load());
        return listener;
    });
    return Promise.all(promises).then((listeners) => listeners.filter((listener) => listener !== undefined));
}
async function _compareDeviceListeners(listenerModels, deviceListeners) {
    if (listenerModels.length !== deviceListeners.length) {
        return { valid: false, message: "Listener models count does not match the number of device listeners" };
    }
    const listenersObj = listenerModels.reduce((acc, listener) => {
        const key = listener._server_id;
        acc[key] = listener;
        return acc;
    }, {});
    for (const listener of deviceListeners) {
        const key = listener._server_id;
        if (!listenersObj[key]) {
            return { valid: false, message: `Device listener with server ID ${key} does not have a corresponding listener model` };
        }
    }
    return { valid: true };
}
// export function getPm2Instance(name: string): Promise<pm2.ProcessDescription | undefined> {
//     return new Promise((resolve, reject) => {
//         pm2.connect((err) => {
//             if (err) return resolve(undefined);
//             pm2.list((err, apps) => {
//                 if (err) {
//                     return resolve(undefined);
//                 }
//                 const instance = apps.find(app => app.name === name);
//                 resolve(instance);
//             });
//         });
//     });
// }
function loadConfigModel(element) {
    return new Promise((resolve) => {
        element.load((organ) => resolve(organ));
    });
}
function getFileInfoByPath(filePath) {
    const pathParts = filePath.split("/");
    const fileName = pathParts.pop() || "";
    const folderPath = pathParts.join("/");
    return { folderPath, fileName };
}
//# sourceMappingURL=lifecycle.js.map