import React, {useRef, useState} from 'react';
import {Alert, Animated, Dimensions, Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useHPMAudio} from '../contexts/HPMAudioContext';
import FontAwesome6 from "@react-native-vector-icons/fontawesome6";
import MaterialIcons from "@react-native-vector-icons/material-icons";
import {color} from '../utils/colorUtils';
import {PlaybackState, useProgress} from '@rntp/player';
import {AudioTrack, AudioType} from "../services/HPMAudioService";
import RBSheet from 'react-native-raw-bottom-sheet';
import SleepTimerControls from "./SleepTimerControls";
import Slider from "@react-native-community/slider";

const {height: SCREEN_HEIGHT} = Dimensions.get("window");

const AudioModalControls = () => {
	// Use universal audio context
	const {
		currentTrack,
		state,
		isPlaying,
		togglePlayPause,
		seekForward,
		seekBackward,
		seekTo,
		stop
	} = useHPMAudio();
	const rotateAnim = useRef(new Animated.Value(0)).current;
	const { position, duration } = useProgress(1);
	// @ts-ignore
	const refRBSheet = useRef();
	const [slidingValue, setSlidingValue] = useState(0);
	const [seeking, setSeeking] = useState(false);

	const onPlayPausePress = async (track: AudioTrack) => {
		try {
			await togglePlayPause(track);
		} catch (error) {
			console.error('Error toggling play/pause:', error);

			// Provide specific error messages based on the error type
			let errorMessage = 'Unable to play this track. Please try again.';

			if (error instanceof Error) {
				if (error.message.includes('network') || error.message.includes('connection')) {
					errorMessage = 'Network error. Please check your internet connection and try again.';
				} else if (error.message.includes('format') || error.message.includes('codec')) {
					errorMessage = 'This audio format is not supported on your device.';
				} else if (error.message.includes('timeout')) {
					errorMessage = 'The stream is taking too long to load. Please try again.';
				} else if (error.message.includes('URL not found') || error.message.includes('not found')) {
					errorMessage = 'This stream is currently unavailable. Please try another one.';
				} else if (error.message.includes('not loaded')) {
					errorMessage = 'Audio streams are not ready yet. Please wait and try again.';
				}
			}

			Alert.alert('Playback Error', errorMessage);
		}
	};
	if (!isPlaying && state !== PlaybackState.Idle && state !== PlaybackState.Buffering && state !== PlaybackState.Ended && state !== PlaybackState.Ready) {
		return;
	}
	if (currentTrack === null) {
		return;
	}
	let nowPlay = currentTrack?.artist + " - " + currentTrack?.title;
	if (currentTrack.type === AudioType.PODCAST || currentTrack.artist.includes('Houston Public Media')) {
		nowPlay = currentTrack.title;
	}

	const formatTime = (seconds: number) => {
		if (!Number.isFinite(seconds)) return '0:00';

		const roundedSeconds = Math.max(0, Math.floor(seconds));
		const minutes = Math.floor(roundedSeconds / 60);
		const remainingSeconds = roundedSeconds % 60;

		return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
	};

	return (
		<>
			<View style={styles.modalButtonContainer}>
				<TouchableOpacity
					style={styles.modalButton}
					// @ts-ignore
					onPress={() => refRBSheet.current.open()}
					disabled={state === PlaybackState.Buffering}
				>
					<MaterialIcons
						name="keyboard-double-arrow-up"
						size={24}
						color={color.primary}
					/>
				</TouchableOpacity>
			</View>
			<RBSheet
				// @ts-ignore
				ref={refRBSheet}
				useNativeDriver={false}
				customStyles={{
					wrapper: {
						backgroundColor: 'rgba(0,0,0,0.35)',
					},
					container: {
						maxWidth: 600,
						maxHeight: 350,
						alignSelf: "center",
						justifyContent: "flex-start",
						borderTopStartRadius: 12,
						borderTopEndRadius: 12,
						backgroundColor: color.primary
					},
					draggableIcon: {
						backgroundColor: '#fff',
					},
				}}
				customModalProps={{
					animationType: 'slide',
					statusBarTranslucent: true,
				}}
				draggable={true}
				dragOnContent={false}
				customAvoidingViewProps={{
					enabled: false,
				}}
				height={(currentTrack.type === AudioType.LIVE_STREAM ? SCREEN_HEIGHT / 3.5 : SCREEN_HEIGHT / 3)}
				closeOnPressBack={true}
			>
				<View style={styles.trackItem}>
					<View style={{
						flexDirection: 'row',
						alignItems: 'center',
						justifyContent: 'flex-end',
						paddingHorizontal: 8,
						paddingVertical: 0,
						gap: 24,
						width: '100%',
						position: 'relative'
					}}>
						<TouchableOpacity
							style={{
								width: 28,
								height: 28,
								justifyContent: 'center',
								alignItems: 'center',
								elevation: 5,
								position: 'absolute',
								top: -16
							}}
							// @ts-ignore
							onPress={() => refRBSheet.current.close()}
						>
							<View style={{
								width: 28,
								height: 28,
								alignItems: 'center',
								justifyContent: 'center'
							}}>
								<MaterialIcons
									name="keyboard-double-arrow-down"
									size={28}
									color={'#fff'}
								/>
							</View>
						</TouchableOpacity>
					</View>
					<View style={styles.topRow}>
					{/* Top Row: Artwork and Now Playing */}
						<View style={styles.artworkContainer}>
							{currentTrack?.artwork ? (
								<Image source={{uri: currentTrack?.artwork}} style={styles.artwork} />
							) : (
								<View style={styles.placeholderArtwork}> <MaterialIcons name="music-note" size={50} color="#666" />
								</View>
							)}
						</View>
						<View style={styles.rightSection}>
							<View style={styles.trackInfo}>
								<Text style={styles.title} numberOfLines={1}>
									{currentTrack?.album}
								</Text>
								<Text style={styles.artist} numberOfLines={3}>
									{nowPlay}
								</Text>
							</View>
						</View>
					</View>
					{/* Audio Scrubber */}
					{!currentTrack.isLiveStream ? (
						<View style={styles.topRow}>
							<Text style={styles.timeText}>
								{formatTime(seeking ? slidingValue : position)}
							</Text>
							<Slider
								value={position}
								maximumValue={duration}
								style={styles.sliderWrapper}
								thumbSize={15}
								maximumTrackTintColor={"#323232"}
								minimumTrackTintColor={"#808080"}
								onValueChange={(value) => { setSeeking(true); setSlidingValue(value); }}
								onSlidingComplete={(value) => {
									seekTo(value);
									setSeeking(false);
								}}
							/>
							<Text style={styles.timeText}>{formatTime(duration)}</Text>
						</View>
					) : ''}

					{/* Audio Controls */}
					<View style={styles.controlsSection}>
					{!currentTrack.isLiveStream ? (
						<TouchableOpacity
							style={[
								styles.seekButton,
								(state === PlaybackState.Buffering) && styles.disabledButton
							]}
							onPress={() => seekBackward(10)}
							disabled={state === PlaybackState.Buffering}
						>
							<MaterialIcons
								name="replay-10"
								size={40}
								color={state !== PlaybackState.Buffering ? color.primary : '#888'}
							/>
						</TouchableOpacity>
					) : ''}
						<TouchableOpacity
							style={[
								styles.mainPlayButton,
								isPlaying && styles.pauseButton,
								(state === PlaybackState.Buffering) && styles.disabledButton
							]}
							onPress={() => onPlayPausePress(currentTrack)}
						>
							<View style={styles.iconWrapper}>
								{(state === PlaybackState.Buffering) ? (
									<Animated.View
										style={[
											styles.iconWrapper,
											{
												transform: [{
													// eslint-disable-next-line react-hooks/refs
													rotate: rotateAnim.interpolate({
														inputRange: [0, 1],
														outputRange: ['0deg', '360deg'],
													}),
												}],
											}
										]}
									>
										<FontAwesome6 name="rotate" size={32} color="#fff" iconStyle={"solid"} />
									</Animated.View>
								) : (
									<View style={styles.iconWrapper}>
										<MaterialIcons
											name={(isPlaying) ? 'pause' : 'play-arrow'}
											size={40}
											color={color.primary}
										/>
									</View>
								)}
							</View>
						</TouchableOpacity>
						<TouchableOpacity
							style={styles.mainPlayButton}
							onPress={() => {
								// @ts-ignore
								refRBSheet.current.close();
								stop();
							}}
						>
							<View style={styles.iconWrapper}>
								<MaterialIcons
									name='stop'
									size={40}
									color={color.primary}
								/>
							</View>
						</TouchableOpacity>
						{!currentTrack.isLiveStream ? (
							<TouchableOpacity
								style={[
									styles.seekButton,
									(state === PlaybackState.Buffering) && styles.disabledButton
								]}
								onPress={() => seekForward(10)}
								disabled={state === PlaybackState.Buffering}
							>
								<MaterialIcons
									name="forward-10"
									size={40}
									color={state !== PlaybackState.Buffering ? color.primary : '#888'}
								/>
							</TouchableOpacity>
						) : ''}
						<SleepTimerControls />
					</View>
				</View>
			</RBSheet>
		</>
	);
};
const styles = StyleSheet.create({
	contentContainer: {
		flex: 1
	},
	trackItem: {
		backgroundColor: color.primary,
		paddingHorizontal: 16,
		paddingTop: 10,
		elevation: 4,
		paddingBottom: 50
	},
	topRow: {
		flexDirection: 'row',
		paddingBottom: 8,
		justifyContent: 'space-between',
		alignItems: 'center'
	},
	sliderWrapper: {
		flex: 1,
		height: 40,
		justifyContent: "center",
		marginHorizontal: 8,
	},
	scrubberTrack: {
		height: 4,
		width: "100%",
		backgroundColor: "rgba(0,0,0,0.5)",
		borderRadius: 2,
		position: "relative",
	},
	scrubberProgress: {
		position: "absolute",
		left: 0,
		top: 0,
		bottom: 0,
		backgroundColor: "#fff",
		borderRadius: 2,
	},
	scrubberThumb: {
		position: "absolute",
		top: -6,
		width: 18,
		height: 18,
		borderRadius: 9,
		backgroundColor: "#fff"
	},
	scrubberThumbTooltip: {
		position: 'absolute',
		top: -50,
		width: 60,
		left: "45%",
		padding: 8,
		backgroundColor: '#000',
		alignItems: 'center',
		shadowColor: '#808080',
		shadowOffset: {
			width: 2,
			height: 2,
		},
		shadowOpacity: 0.4,
		shadowRadius: 4,
		borderRadius: 4
	},
	scrubberThumbTooltipText: {
		fontSize: 14,
		color: '#fff',
		fontWeight: "bold"
	},
	artworkContainer: {
		position: 'relative',
		width: 75,
		height: 75,
		borderRadius: 14,
		overflow: 'hidden',
		marginRight: 12,
		backgroundColor: '#f5f7fa',
		alignItems: 'center'
	},
	artwork: {
		width: '100%',
		height: '100%',
		resizeMode: 'cover',
		borderRadius: 14,
	},
	placeholderArtwork: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: '#f5f7fa',
		borderRadius: 14,
	},
	playingIndicator: {
		position: 'absolute',
		bottom: 8,
		right: 8,
		backgroundColor: color.primary,
		borderRadius: 12,
		padding: 6,
		shadowColor: color.primary,
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.4,
		shadowRadius: 4,
		elevation: 4,
	},
	loadingIndicator: {
		position: 'absolute',
		bottom: 8,
		right: 8,
		backgroundColor: '#6c757d',
		borderRadius: 12,
		padding: 6,
		shadowColor: '#6c757d',
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.4,
		shadowRadius: 4,
		elevation: 4,
	},
	rightSection: {
		flex: 2,
		justifyContent: 'space-between',
		paddingVertical: 4,
	},
	trackInfo: {
		flex: 2,
		justifyContent: 'center',
		paddingRight: 8,
	},
	title: {
		color: '#fff',
		fontSize: 12,
		fontWeight: '500',
		marginBottom: 2,
		lineHeight: 16,
	},
	artist: {
		color: '#fff',
		fontSize: 16,
		fontWeight: '700',
		lineHeight: 20,
	},
	controlsSection: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: 8,
		paddingVertical: 8,
		gap: 16,
		width: '100%',
		height: 60,
		position: "relative"
	},
	seekButton: {
		alignItems: 'center',
		justifyContent: 'center',
		width: 40,
		height: 40,
		backgroundColor: '#fff',
		borderRadius: 20,
		shadowColor: '#000',
		shadowOffset: {
			width: 0,
			height: 1,
		},
		shadowOpacity: 0.08,
		shadowRadius: 2,
		elevation: 2,
	},
	disabledButton: {
		backgroundColor: '#f0f0f0',
		shadowOpacity: 0.05,
	},
	mainPlayButton: {
		width: 40,
		height: 40,
		backgroundColor: "#fff",
		borderRadius: 20,
		justifyContent: 'center',
		alignItems: 'center',
		shadowColor: color.primary,
		shadowOffset: {
			width: 0,
			height: 3,
		},
		shadowOpacity: 0.25,
		shadowRadius: 6,
		elevation: 5,
	},
	pauseButton: {
		shadowColor: '#e74c3c',
	},
	loadingButton: {
		backgroundColor: '#6c757d',
		shadowColor: '#6c757d',
	},
	iconWrapper: {
		width: 40,
		height: 40,
		justifyContent: 'center',
		alignItems: 'center',
	},
	timeText: {
		color: "#fff",
		fontSize: 12,
		fontWeight: "700",
		textAlign: "center",
		width: 44,
	},
	modalButtonContainer: {
		position: 'relative',
		width: 28,
		height: 28,
		borderRadius: 14,
		overflow: 'hidden',
		marginLeft: 12,
		backgroundColor: '#f5f7fa',
		alignItems: 'center',
		shadowColor: '#000',
		shadowOffset: {
			width: 0,
			height: 1,
		},
		shadowOpacity: 0.08,
		shadowRadius: 2,
		elevation: 2,
	},
	modalButton: {
		width: 28,
		height: 28,
		alignItems: 'center',
		justifyContent: 'center'
	}
});
export default AudioModalControls;