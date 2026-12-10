import { registerRootComponent } from 'expo';
import TrackPlayer, { Event } from '@rntp/player';
import { PlaybackService } from './src/services/HPMAudioService';
// eslint-disable-next-line import/no-named-as-default
import PushNotificationService from "./src/services/PushNotificationService";
import { setBackgroundMessageHandler } from "@react-native-firebase/messaging";
import App from './App';

setBackgroundMessageHandler( PushNotificationService.getMessaging(), async (remoteMessage) => {
	console.log("Message handled in background", remoteMessage);
});
// Register the playback service for background audio and remote controls
TrackPlayer.registerPlaybackSession(() => {
	const hpmAudioService = PlaybackService();
	TrackPlayer.addEventListener(Event.BrowseRefreshRequested, async () => {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 30_000);
		try {
			//console.log("CarPlay: RPS - Fetching new browse tree");
			TrackPlayer.setBrowseTree(await hpmAudioService.fetchBrowseTree());
		} catch {
			// Keep the tree the car is already showing.
		} finally {
			clearTimeout(timeout);
		}
	});

	if (TrackPlayer.getBrowseTreeInfo().isEmpty) {
		//console.log("CarPlay: RPS - Inserting bundled browse tree");
		TrackPlayer.setBrowseTree(hpmAudioService.getBundledBrowseTree());
	}
});

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
