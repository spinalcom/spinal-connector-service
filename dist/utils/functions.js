"use strict";
/*
 * Copyright 2021 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Free Software license Agreement ("Agreement")
 * carefully.
 *
 * This Agreement is a legally binding contract between
 * the Licensee (as defined below) and SpinalCom that
 * sets forth the terms and conditions that govern your
 * use of the Program. By installing and/or using the
 * Program, you agree to abide by all the terms and
 * conditions stated or referenced herein.
 *
 * If you do not agree to abide by these terms and
 * conditions, do not demonstrate your acceptance and do
 * not install or use the Program.
 * You should have received a copy of the license along
 * with this file. If not, see
 * <http://resources.spinalcom.com/licenses.pdf>.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.waitModelReady = waitModelReady;
exports.guid = guid;
exports.s4 = s4;
exports.getPathData = getPathData;
exports.loadPtr = loadPtr;
exports.generateUniqueId = generateUniqueId;
const spinal_core_connectorjs_type_1 = require("spinal-core-connectorjs_type");
const axios_retry_1 = __importDefault(require("axios-retry"));
const axios_1 = __importDefault(require("axios"));
// im;
// const Q = require("q");
function waitModelReady() {
    return new Promise((resolve) => {
        const waitModelReadyLoop = () => {
            if (spinal_core_connectorjs_type_1.FileSystem._sig_server === false) {
                setTimeout(waitModelReadyLoop, 200);
                return;
            }
            resolve();
        };
        waitModelReadyLoop();
    });
}
function guid(name) {
    return `${name}-${s4() + s4()}-${s4()}-${s4()}-${s4()}-${s4() + s4() + s4()}-${Date.now().toString(16)}`;
}
function s4() {
    return Math.floor((1 + Math.random()) * 0x10000)
        .toString(16)
        .substring(1);
}
async function getPathData(path_ptr, hubUrl = "") {
    const pathModel = await loadPtr(path_ptr);
    await waitPathModelReady(pathModel);
    const path = `${hubUrl}/sceen/_?u=${pathModel._server_id}`;
    const client = axios_1.default.create({ baseURL: hubUrl });
    (0, axios_retry_1.default)(client, { retries: 3, retryDelay: axios_retry_1.default.exponentialDelay });
    return client.get(path, { responseType: "arraybuffer" }).then((response) => {
        // return Buffer.from(response.data);
        return new Uint8Array(response.data);
    });
}
function waitPathModelReady(pathModel) {
    return new Promise((resolve) => {
        const waitPathModelReadyLoop = () => {
            if (pathModel.remaining.get() > 0) {
                setTimeout(waitPathModelReadyLoop, 500);
                return;
            }
            resolve(true);
        };
        waitPathModelReadyLoop();
    });
}
function loadPtr(ptr) {
    return new Promise((resolve, reject) => {
        try {
            ptr.load((data) => resolve(data));
        }
        catch (error) {
            reject(error);
        }
    });
}
function generateUniqueId() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
        const random = (Math.random() * 16) | 0;
        const value = char === "x" ? random : (random & 0x3) | 0x8;
        return value.toString(16);
    });
}
//# sourceMappingURL=functions.js.map