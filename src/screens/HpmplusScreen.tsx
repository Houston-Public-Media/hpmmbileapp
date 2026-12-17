import React, {useEffect, useState} from 'react';
import { View, Text, ScrollView, Dimensions, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, StatusBar, } from 'react-native';
import { fetchHomeHeroes, fetchHomeManifest, fetchHomeRails, } from '../services/homeService';
import HomeTabs from '../components/HomeTabs';

import HomeRail from '../components/HomeRail';
import HeroCard from '../components/HeroCard';
const {width} = Dimensions.get('window');
const CARD_WIDTH = width - 56;

export default function HpmplusScreen() {
  const [heroes, setHeroes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rails, setRails] = useState<any[]>([]);
  const [railsLoading, setRailsLoading] = useState(true);

  useEffect(() => {
    loadHeroes();
    loadHomeRails();
  }, []);

  const loadHeroes = async () => {
    try {
      const response = await fetchHomeHeroes();
      setHeroes(response);
    } catch (error) {
      console.log('Heroes API Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadHomeRails = async () => {
    try {
      setRailsLoading(true);
      const manifest = await fetchHomeManifest();

      if (!manifest?.id) {
        console.log('Home Screen Rail ID missing');
        return;
      }

     // console.log('Total rails:', manifest.collections?.length);
      const allRails: any[] = [];
      const pageSize = 20;

      for ( let skip = 0; skip < (manifest.collections?.length ?? 0); skip += pageSize ) {
        const page = await fetchHomeRails( manifest.id, skip, pageSize, 20, ); // Maximum items per rail, if supported
        allRails.push(...page);
      }

      // console.log( 'POPULATED RAILS:', allRails.map((rail: any) => ({
      //     id: rail.id,
      //     title: rail.title,
      //     itemCount: rail.items?.length,
      //   })),
      // );

      setRails(allRails);

    } catch (error) {
      console.log('HOME RAILS ERROR:', error);
    } finally {
      setRailsLoading(false);
    }
  };



  const getHeroImage = (hero: any): string | null => {
    const image =hero.images?.find( (item: any) => item.profile === 'hero-mobile', ) || hero.images?.find( (item: any) => item.profile === 'hero-mezzanine', );
    return image?.transformTemplate || null;
  };

  const handlePlay = (hero: any) => {
    Alert.alert('Play', hero.title || 'Episode');
  };

  const handleDetails = (hero: any) => {
    Alert.alert( hero.title || 'Details', hero.body || 'Episode details', );
  };

  const handleAdd = (hero: any) => {
    Alert.alert( 'My List', `${hero.title || 'Episode'} added to your list`,  );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={styles.loadingText}>
          Loading Heroes...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>

        <HomeTabs />

        {heroes.length === 0 ? (
          <Text style={styles.emptyText}>
            No heroes available
          </Text>
        ) : (
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carouselContent}>
            {heroes.map((hero, index) => (
              <HeroCard
                key={hero?.id || index}
                hero={hero}
                imageUrl={getHeroImage(hero)}
                width={CARD_WIDTH}
                onPlay={handlePlay}
                onDetails={handleDetails}
                onAdd={handleAdd}
              />

              
            ))}
          </ScrollView>
        )}
        <TouchableOpacity style={styles.passportBanner} activeOpacity={0.8} onPress={() => Alert.alert( 'Passport', 'Connect your Passport subscription screen here.', ) }>
          <Text style={styles.passportText} numberOfLines={1}> Join Passport to access all streaming content </Text>
          <View style={styles.arrowCircle}>
            <Text style={styles.arrowText}>➜</Text>
          </View>
        </TouchableOpacity>

        {/* HOME RAILS STARTS HERE */}
        {rails.map((rail, index) => (
          <HomeRail key={rail.id || index} rail={rail} />
        ))}
        {railsLoading && (
          <ActivityIndicator color="#FFFFFF" style={{marginTop: 20}} />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080808',
  },

  scrollContent: {
    paddingBottom: 30,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#080808',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 12,
  },
  header: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 20,
    marginHorizontal: 28,
  },
  emptyText: {
    color: '#FFFFFF',
    padding: 20,
  },
  carouselContent: {
    paddingHorizontal: 28,
  },
  passportBanner: {
    marginHorizontal: 28,
    marginTop: 36,
    backgroundColor: '#26272B',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passportText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
  },
  arrowCircle: {
    width: 16,
    height: 16,
    borderWidth: 0.2,
    borderColor: '#FFFFFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  arrowText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
});
