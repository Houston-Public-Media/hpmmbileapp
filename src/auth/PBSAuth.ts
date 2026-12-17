import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

import {
  initializePBSDevice,
  initializePBSSSO,
} from '../services/pbsService';

import { PBSViewer } from '../type';

const REDIRECT_URI = 'hpmplus://pbs-login';

const DEVICE_KEY = 'pbs_device_id';
const VIEWER_KEY = 'pbs_viewer';
const STATE_KEY = 'pbs_oauth_state';

// Get persistent device ID
async function getDeviceId(): Promise<string> {

  let deviceId =
    await SecureStore.getItemAsync(DEVICE_KEY);

  if (!deviceId) {
    deviceId = Crypto.randomUUID();

    await SecureStore.setItemAsync(
      DEVICE_KEY,
      deviceId
    );
  }

  return deviceId;
}

// PBS Login
export async function loginWithPBS() {

  try {

    // 1. Initialize device

    const deviceId = await getDeviceId();

    const device = await initializePBSDevice(deviceId);

    const returnedDeviceId =
      device.device?.deviceId ||
      device.deviceId;

    if (!returnedDeviceId) {
      throw new Error('PBS device initialization failed');
    }

    await SecureStore.setItemAsync(
      DEVICE_KEY,
      returnedDeviceId
    );

    // 2. Initialize SSO

    const sso = await initializePBSSSO(
      returnedDeviceId,
      REDIRECT_URI
    );

    if (!sso.authorizationUrl || !sso.state) {
      throw new Error('Invalid PBS SSO response');
    }

    // 3. Save state

    await SecureStore.setItemAsync(
      STATE_KEY,
      sso.state
    );

    // 4. Open browser

    const result =
      await WebBrowser.openAuthSessionAsync(
        sso.authorizationUrl,
        REDIRECT_URI
      );

    if (result.type !== 'success' || !result.url) {
      return {
        success: false,
        cancelled: result.type === 'cancel',
        error: 'PBS login was not completed',
      };
    }

    // 5. Parse callback

    const callback = Linking.parse(result.url);
    const params = callback.queryParams ?? {};

    if (params.oauth_error) {
      throw new Error(String(params.oauth_error));
    }

    // 6. Validate state

    const expectedState =
      await SecureStore.getItemAsync(STATE_KEY);

    const returnedState =
      String(params.state ?? '');

    if (
      !expectedState ||
      expectedState !== sso.state ||
      returnedState !== expectedState
    ) {
      throw new Error('Invalid OAuth state');
    }

    await SecureStore.deleteItemAsync(STATE_KEY);

    // 7. Validate authorization

    if (
      String(params.success) !== '1' ||
      String(params.device_id ?? '') !== returnedDeviceId
    ) {
      throw new Error('PBS authorization failed');
    }

    // 8. Refresh device

    const session =
      await initializePBSDevice(returnedDeviceId);

    if (!session.viewer?.id) {
      throw new Error(
        'Unable to retrieve authenticated PBS viewer'
      );
    }

    // 9. Save viewer

    await SecureStore.setItemAsync(
      VIEWER_KEY,
      JSON.stringify(session.viewer)
    );

    return {
      success: true,
      viewer: session.viewer,
    };

  } catch (error) {

    console.error('PBS LOGIN ERROR:', error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'PBS login failed',
    };

  } finally {

    await SecureStore.deleteItemAsync(STATE_KEY);

  }
}

// Get viewer
export async function getPBSViewer():
  Promise<PBSViewer | null> {

  const viewer =
    await SecureStore.getItemAsync(VIEWER_KEY);

  if (!viewer) return null;

  try {
    return JSON.parse(viewer) as PBSViewer;
  } catch {
    return null;
  }
}

// Logout
export async function logoutPBS() {

  await SecureStore.deleteItemAsync(VIEWER_KEY);
  await SecureStore.deleteItemAsync(STATE_KEY);

}

// Check login
export async function isPBSLoggedIn() {

  const viewer = await getPBSViewer();

  return !!viewer?.id;
}