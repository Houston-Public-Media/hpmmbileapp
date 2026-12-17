import React from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Dimensions, } from 'react-native';
const {width} = Dimensions.get('window');
const PASSPORT_PNG_URL =
  'https://cdn.houstonpublicmedia.org/assets/images/posterPassport.png';

interface Props {
  rail: any;
}
export default function HomeRail({rail}: Props) {
  const items = rail?.items ?? [];
  if (!items.length) {
    return null;
  }

  return (
    <View style={styles.container}>
     <Text style={styles.title}>
      {rail?.title || rail?.name || rail?.collection?.title}
    </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content}>
        {items.map((item: any, index: number) => {
          const show = item?.show || item?.video?.show || item;
          const video = item?.video || item;
          const isVideo = !!item?.video || (!item?.show && !item?.images?.some((img: any) => img.profile === 'show-poster2x3',) && item?.images?.some( (img: any) => img.profile === 'video-mezzanine16x9',
              ));

          const images = isVideo ? video?.images || item?.images || []  : show?.images || item?.images || [];

          const image = isVideo ? images.find( (img: any) => img.profile === 'video-mezzanine16x9',  ) ||
              images.find(
                (img: any) => img.profile === 'asset-mezzanine-16x9',
              ) ||
              images[0]
            : images.find(
                (img: any) => img.profile === 'show-poster2x3',
              ) || images[0];

          const imageUrl =
            image?.transformTemplate ||
            image?.url ||
            image?.image;

          const finalImageUrl = imageUrl?.replace( '{options*}', isVideo ? 'width=600' : 'width=400', );

          // Passport badge only for shows
          const isPassport = !isVideo && (show?.passportLevel === 'SOME' || show?.passportLevel === 'ALL');

          return (
            <View
              key={item?.id || index}
              style={[
                styles.card,
                isVideo && styles.videoCard,
              ]}>
              <View
                style={[
                  styles.imageContainer,
                  isVideo && styles.videoImageContainer,
                ]}>
                {finalImageUrl ? (
                  <Image
                    source={{uri: finalImageUrl}}
                    style={styles.image}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.placeholder} />
                )}

                {isPassport && (
                  <Image
                    source={{uri: PASSPORT_PNG_URL}}
                    style={styles.passportIcon}
                    resizeMode="contain"
                  />
                )}
              </View>

              <Text style={styles.itemTitle} numberOfLines={2}>
                {isVideo
                  ? video?.title || item?.title || ''
                  : show?.title || item?.title || ''}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 28,
    marginBottom: 14,
  },
  content: {
    paddingHorizontal: 28,
    alignItems: 'flex-start',
  },
  card: {
    width: width * 0.32,
    marginRight: 12,
  },
  videoCard: {
    width: width * 0.55,
  },
  imageContainer: {
    width: '100%',
    height: 220,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#262626',
  },
  videoImageContainer: {
    height: 125,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#262626',
    borderRadius: 8,
  },
  passportIcon: {
    position: 'absolute',
    top: 0,
    right: -8,
    width: 42,
    height: 26,
  },
  itemTitle: {
    color: '#FFFFFF',
    marginTop: 8,
    fontSize: 13,
  },
});