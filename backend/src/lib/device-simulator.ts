import { randomUUID } from 'node:crypto';
import type { DeviceProfile } from './types';

const models = ['Mock-Android-14', 'Mock-iOS-17', 'Mock-WebApp'];
const versions = ['1.0', '1.1', '1.2'];

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)] as T;
}

export function generateNewDeviceProfile(): DeviceProfile {
  const model = pick(models);
  const osVersion = pick(versions);
  return {
    deviceId: randomUUID(),
    advertisingId: randomUUID(),
    model,
    osVersion,
    userAgent: 'BBMiniMock/0.1 (' + model + '; ' + osVersion + ') TelegramMiniApp',
    timestamp: Date.now()
  };
}

