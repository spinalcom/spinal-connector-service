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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateUniqueId = exports.loadPtr = exports.getPathData = exports.s4 = exports.guid = exports.waitModelReady = void 0;
const spinal_core_connectorjs_type_1 = require("spinal-core-connectorjs_type");
const axios_retry_1 = require("axios-retry");
const spinalCore = require("spinal-core-connectorjs_type");
const axios_1 = require("axios");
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
exports.waitModelReady = waitModelReady;
function guid(name) {
    return `${name}-${s4() + s4()}-${s4()}-${s4()}-${s4()}-${s4() + s4() + s4()}-${Date.now().toString(16)}`;
}
exports.guid = guid;
function s4() {
    return Math.floor((1 + Math.random()) * 0x10000)
        .toString(16)
        .substring(1);
}
exports.s4 = s4;
/**
 * The session of the connection for a file read (X-Spinal-Session), for the hubs that ask for it (SpinalHub 4.3.0 and
 * later with --files-need-session): given by pathFileRequest of spinal-core-connectorjs 2.6.0 and later. With an older
 * connector, or no connection yet, no header: the request is the same as before.
 */
function hubFileHeaders(serverId) {
    const pathFileRequest = spinalCore.pathFileRequest;
    if (typeof pathFileRequest !== "function" || serverId === undefined)
        return {};
    try {
        return pathFileRequest(serverId).headers || {};
    }
    catch (e) {
        return {};
    }
}
function getPathData(path_ptr, hubUrl = "") {
    return __awaiter(this, void 0, void 0, function* () {
        const pathModel = yield loadPtr(path_ptr);
        yield waitPathModelReady(pathModel);
        const path = `${hubUrl}/sceen/_?u=${pathModel._server_id}`;
        const client = axios_1.default.create({ baseURL: hubUrl });
        (0, axios_retry_1.default)(client, { retries: 3, retryDelay: axios_retry_1.default.exponentialDelay });
        return client.get(path, { responseType: "arraybuffer", headers: hubFileHeaders(pathModel._server_id) }).then((response) => {
            // return Buffer.from(response.data);
            return new Uint8Array(response.data);
        });
    });
}
exports.getPathData = getPathData;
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
exports.loadPtr = loadPtr;
function generateUniqueId() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
        const random = (Math.random() * 16) | 0;
        const value = char === "x" ? random : (random & 0x3) | 0x8;
        return value.toString(16);
    });
}
exports.generateUniqueId = generateUniqueId;
//# sourceMappingURL=functions.js.map