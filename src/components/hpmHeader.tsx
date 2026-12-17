import React, { useEffect, useState } from 'react'
import { Linking, StyleSheet, Text, View, TouchableOpacity, Image, Dimensions } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { DrawerNavigationProp } from '@react-navigation/drawer'
import Ionicons from "@react-native-vector-icons/ionicons";
const { width: screenWidth } = Dimensions.get('window');
const logoWidth = Math.min(210, screenWidth * 0.65);
const logoHeight = Math.min(41, logoWidth / 6.3965517241);

export const HPMHeader: React.FC = () => {
	const navigation = useNavigation<DrawerNavigationProp<any>>();
	const handleLogoPress = () => {
		navigation.openDrawer();
	};

	return (
		<View style={styles.header}>
			<TouchableOpacity onPress={handleLogoPress}>
				<Image source={{uri: `https://cdn.houstonpublicmedia.org/assets/images/HPM_Show-Logo_App_white-black.png`}} style={styles.logo} />
			</TouchableOpacity>	
			<TouchableOpacity style={styles.settingsButton}>
        		<Ionicons name="settings-outline" size={24} color="#FFFFFF" />
      		</TouchableOpacity>		
		</View>
	)
}

const styles = StyleSheet.create({
	header: {
		backgroundColor: '#000',
		justifyContent: 'space-between',
		alignItems: 'center',
		padding: 5,
		height: 85,
		flexDirection: 'row',
		flexWrap: 'wrap'
	},
	logo: {
		width: logoWidth,
		height: logoHeight,
		//marginRight: 5,
		resizeMode: 'contain',
		marginTop: 2
	},

	settingsButton: {
		padding: 8,
		justifyContent: 'center',
		alignItems: 'center',
	},	
})