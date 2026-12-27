'use strict';
/* Copyright (c) 2026 Merlin Lietz and contributors
 * SPDX-License-Identifier: GPL-3.0-only */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '../scripts/detect_devices.js'), 'utf8');
const device = (num, port = '1-3') => ({
    vendorId: 0x04d9, productId: 0xfd01, interface: num, path: `${port}:1.${num}`
});

function detect(devices, flag = '--lcd-path') {
    const output = [];
    let driver;
    const hid = {
        setDriverType(name) { driver = name; },
        devices() { return driver === 'libusb' ? devices : [{ ...device(1), path: '/dev/hidraw1' }]; }
    };
    const stop = new Error('exit');
    const proc = { argv: ['node', 'detect_devices.js', flag], exitCode: 0,
        exit(code) { this.exitCode = code; throw stop; } };
    try {
        vm.runInNewContext(script, {
            require: name => ({ 'node-hid': hid, fs: { readdirSync: () => ['ttyUSB3', 'tty0'] }, path: path.posix })[name],
            console: { log: value => output.push(value), error() {} },
            process: proc
        });
    } catch (error) {
        if (error !== stop) throw error;
    }
    return { code: proc.exitCode, output };
}

test('installer uses libusb and picks interface 1 regardless of enumeration order', () => {
    for (const order of [[0, 1, 2], [2, 0, 1]]) {
        const devices = order.map(num => device(num));
        devices.unshift({ ...device(1, '1-8'), vendorId: 0xffff });
        assert.deepEqual(detect(devices), { code: 0, output: ['1-3:1.1'] });
    }
});

test('missing or ambiguous displays do not suggest an arbitrary USB path', () => {
    for (const devices of [[], [device(0), device(2)], [device(1), device(1, '1-4')]]) {
        assert.deepEqual(detect(devices), { code: 2, output: [] });
    }
});

test('diagnostics keep all matching interfaces and LED detection works without a display', () => {
    const data = JSON.parse(detect([device(0), device(1), device(2)], '').output[0]);
    assert.deepEqual(data.lcd.map(d => d.interface), [0, 1, 2]);
    assert.deepEqual(detect([], '--led-path'), { code: 0, output: ['/dev/ttyUSB3'] });
});
