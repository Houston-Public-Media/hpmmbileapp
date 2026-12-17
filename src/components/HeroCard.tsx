import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet,} from 'react-native';

interface HeroCardProps {
  hero: any;
  imageUrl: string | null;
  onPlay: (hero: any) => void;
  onDetails: (hero: any) => void;
  onAdd: (hero: any) => void;
  width: number;
}

export default function HeroCard({
  hero,
  imageUrl,
  onPlay,
  onDetails,
  onAdd,
  width,
}: HeroCardProps) {
  return (
    <View style={[styles.heroCard, {width}]}>
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <Image source={{uri: imageUrl}}  style={styles.heroImage} resizeMode="cover"  />
        ) : (
          <View style={styles.imagePlaceholder}>
            
          </View>
        )}

        
      </View>

      {/* Card Content */}

      <View style={styles.cardContent}>
        <Text style={styles.category}>
          {hero?.category || 'Frontline'}
        </Text>

        <Text style={styles.title} numberOfLines={2}>
          {hero?.title || ''}
        </Text>

        <Text style={styles.metadata}>
          {hero?.season
            ? `SEASON ${hero.season}`
            : 'SEASON 42'}
          {' · '}
          {hero?.episode
            ? `EP ${hero.episode}`
            : 'EP 11'}
          {' · '}
          {hero?.duration || '84 MIN'}
        </Text>

        {/* Buttons */}

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.playButton}
            onPress={() => onPlay(hero)}
            activeOpacity={0.8}>
            <Text style={styles.playIcon}>▶</Text>
            <Text style={styles.playText}>Play</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.detailsButton}
            onPress={() => onDetails(hero)}
            activeOpacity={0.8}>
            <Text style={styles.detailsText}>Details</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => onAdd(hero)}
            activeOpacity={0.8}>
            <Text style={styles.addText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: '#15161A',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#292A2E',
    marginRight: 10,
  },

  imageContainer: {
    width: '100%',
    height: 220,
    backgroundColor: '#202124',
  },

  heroImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },

  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#292A2E',
  },

  placeholderText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  imageBadgeContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
  },

  imageBadge: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },

  cardContent: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 22,
  },

  category: {
    color: '#92949B',
    fontSize: 16,
    marginBottom: 14,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 20,
    lineHeight: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  metadata: {
    color: '#B6B6BB',
    fontSize: 12,
    marginBottom: 15,
    letterSpacing: 0.4,
  },

  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  playButton: {
    flex: 1.25,
    height: 34,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  playIcon: {
    color: '#000000',
    fontSize: 12,
    marginRight: 12,
  },

  playText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '600',
  },

  detailsButton: {
    flex: 1,
    height: 34,
    backgroundColor: '#26272B',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  detailsText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },

  addButton: {
    width: 34,
    height: 34,
    backgroundColor: '#26272B',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  addText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '300',
    lineHeight: 34,
  },
});
