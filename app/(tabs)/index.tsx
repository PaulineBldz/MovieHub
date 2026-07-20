import { Image } from 'expo-image';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';


type ContentType = 'Series' | 'Movie';

type WatchItem = {
  id: number;
  title: string;
  poster: string;
  backdrop: string;
  rating: number;
  year: string;
  overview: string;
  genre: string;
  type: ContentType;
  episodes?: number;
  runtime?: string;
};

type TmdbBase = {
  id: number;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  overview: string;
  genre_ids?: number[];
};

type TmdbShow = TmdbBase & {
  name: string;
  first_air_date?: string;
};

type TmdbMovie = TmdbBase & {
  title: string;
  release_date?: string;
};

const TMDB_API_KEY = process.env.EXPO_PUBLIC_TMDB_API_KEY;
const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_URL = 'https://image.tmdb.org/t/p/w780';

const genres: Record<number, string> = {
  18: 'Drama',
  28: 'Action',
  35: 'Comedy',
  53: 'Thriller',
  80: 'Crime',
  9648: 'Mystery',
  10749: 'Romance',
  10751: 'Family',
  10759: 'Action',
  10765: 'Fantasy',
};

const fallbackImage =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80';

const fallbackItems: WatchItem[] = [
  {
    id: 1,
    title: 'Queen of Tears',
    poster: 'https://image.tmdb.org/t/p/w500/bEmMYQxbhC15HPknimFRg9zY37a.jpg',
    backdrop: 'https://tse3.mm.bing.net/th/id/OIP.g3dtJk1ugtmtq5IMKv61hQHaD5?cb=thfc1falcon4&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 8.4,
    year: '2024',
    genre: 'Romance',
    type: 'Series',
    episodes: 16,
    overview:
      'A powerful couple faces a crisis that tests their marriage, pride, and ability to choose each other again.',
  },
  {
    id: 2,
    title: 'Lovely Runner',
    poster: 'https://image.tmdb.org/t/p/original/xJQyrif5M4UMoVBrBlwUabtaRxB.jpg',
    backdrop: 'https://thf.bing.com/th/id/OIP.yE38xH9vxOAI14YcRt7iRwHaEK?w=320&h=180&c=7&r=0&o=7&cb=thfc1falcon4&dpr=1.1&pid=1.7&rm=3',
    rating: 8.7,
    year: '2024',
    genre: 'Fantasy',
    type: 'Series',
    episodes: 16,
    overview: 'A devoted fan travels through time to protect the artist who changed her life.',
  },
  {
    id: 3,
    title: 'Crash Landing on You',
    poster: 'https://i.pinimg.com/originals/89/d9/e2/89d9e207e612a441b5085c7d7d4afad1.jpg',
    backdrop: 'https://images.squarespace-cdn.com/content/v1/5796c3fc15d5dbda8ad72bf9/1594350975169-1IR3CNR6KGT3ARR3PBPV/CrashLandingOnYou.jpg',
    rating: 8.6,
    year: '2019',
    genre: 'Romance',
    type: 'Series',
    episodes: 16,
    overview:
      'A South Korean heiress accidentally lands in North Korea and meets an officer willing to risk everything.',
  },
  {
    id: 4,
    title: 'Moving',
    poster: 'https://photos.hancinema.net/photos/largephoto1713637.jpg',
    backdrop: 'https://thf.bing.com/th/id/OIP.JrGJB6oDCr2oxH5icg3RjgHaEK?w=306&h=180&c=7&r=0&o=7&cb=thfc1falcon4&dpr=1.1&pid=1.7&rm=3',
    rating: 8.5,
    year: '2023',
    genre: 'Action',
    type: 'Series',
    episodes: 20,
    overview: 'Teenagers with hidden powers and their parents are pulled into a dangerous conspiracy.',
  },
  {
    id: 5,
    title: 'Vincenzo',
    poster: 'https://i.pinimg.com/originals/90/b1/93/90b193eb3820a39dd6701d49a25ebacf.jpg',
    backdrop: 'https://media.matamata.com/thumbs/2021/02/17/71803-vincenzo-instagramattvndramaofficial/745x489-img-71803-vincenzo-instagramattvndramaofficial.jpg',
    rating: 8.5,
    year: '2021',
    genre: 'Crime',
    type: 'Series',
    episodes: 20,
    overview: 'A Korean-Italian consigliere returns to Seoul and brings mafia-style justice to corrupt villains.',
  },
  {
    id: 6,
    title: 'Hotel del Luna',
    poster: 'https://i.pinimg.com/originals/28/c1/3a/28c13a74d5f98e2f8d5d1af8c99c31db.jpg',
    backdrop: 'https://thf.bing.com/th/id/OIP.StfMJFLAYZplipZ-8-mc4QHaEK?o=7&cb=thfc1falcon4rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 8.6,
    year: '2019',
    genre: 'Fantasy',
    type: 'Series',
    episodes: 16,
    overview: 'An elite hotelier is bound to manage a supernatural hotel for ghosts with unfinished business.',
  },
  {
    id: 7,
    title: 'Alchemy of Souls',
    poster: 'https://thf.bing.com/th/id/OIP.DnTzk4Jusaqp0Ba0twiikQHaNK?w=187&h=333&c=7&r=0&o=7&cb=thfc1falcon4&dpr=1.1&pid=1.7&rm=3',
    backdrop: 'https://thf.bing.com/th/id/OIP.lbS9VK_nvdAUAIYso3mWIgHaEK?o=7&cb=thfc1falcon4rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 8.6,
    year: '2022',
    genre: 'Fantasy',
    type: 'Series',
    episodes: 30,
    overview: 'Young mages navigate forbidden magic, hidden identities, and a kingdom shaped by dangerous spells.',
  },
  {
    id: 8,
    title: 'Business Proposal',
    poster: 'https://tse4.mm.bing.net/th/id/OIP.KFsrlrcV50u6tu8LnKigjAHaKY?cb=thfc1falcon4&rs=1&pid=ImgDetMain&o=7&rm=3',
    backdrop: 'https://tse4.mm.bing.net/th/id/OIP.i-qxDNW3poOL0kMiiwKMIgHaEK?cb=thfc1falcon4&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 8.1,
    year: '2022',
    genre: 'Comedy',
    type: 'Series',
    episodes: 12,
    overview: 'An office worker goes on a blind date in disguise and accidentally meets her own CEO.',
  },
  {
    id: 9,
    title: 'The Glory',
    poster: 'https://tse4.mm.bing.net/th/id/OIP.4wAAiBsgxOesUBtKO4jurQHaK-?cb=thfc1falcon4&rs=1&pid=ImgDetMain&o=7&rm=3',
    backdrop: 'https://thf.bing.com/th/id/OIP.jEDTNr-s0_gDQMFTN5On_wHaD4?o=7&cb=thfc1falcon4rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 8.5,
    year: '2022',
    genre: 'Thriller',
    type: 'Series',
    episodes: 16,
    overview: 'A woman builds a meticulous revenge plan against the classmates who destroyed her youth.',
  },
  {
    id: 10,
    title: 'Reply 1988',
    poster: 'https://i.pinimg.com/originals/9a/b9/60/9ab9606eea3331370af2680e593a5734.jpg',
    backdrop: 'https://thf.bing.com/th/id/OIP.Qu4hMQy9ZizLL9AyjXujRAHaEK?o=7&cb=thfc1falcon4rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 8.7,
    year: '2015',
    genre: 'Family',
    type: 'Series',
    episodes: 20,
    overview: 'Five families in one neighborhood grow through friendship, first love, and everyday warmth.',
  },
  {
    id: 11,
    title: '20th Century Girl',
    poster: 'https://i.pinimg.com/736x/e5/3a/ce/e53acee9f82da8bb8eacd7944f4e7dec.jpg',
    backdrop: 'https://tse3.mm.bing.net/th/id/OIP.Uf6GGnjQ1SqFtK_ouupTFwHaEK?cb=thfc1falcon4&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 8.1,
    year: '2022',
    genre: 'Romance',
    type: 'Movie',
    runtime: '119 min',
    overview: 'A teenager keeps tabs on her best friend’s crush and stumbles into a tender first love.',
  },
  {
    id: 12,
    title: 'Train to Busan',
    poster: 'https://m.media-amazon.com/images/M/MV5BMTkwOTQ4OTg0OV5BMl5BanBnXkFtZTgwMzQyOTM0OTE@._V1_FMjpg_UX1000_.jpg',
    backdrop: 'https://tse2.mm.bing.net/th/id/OIP.B7WUaTD2AEzZ-Vz4IzLajgHaFj?cb=thfc1falcon4&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 7.8,
    year: '2016',
    genre: 'Action',
    type: 'Movie',
    runtime: '118 min',
    overview: 'Passengers fight to survive when a zombie outbreak spreads through a speeding train.',
  },
  {
    id: 13,
    title: 'Midnight Runners',
    poster: 'https://m.media-amazon.com/images/M/MV5BYmRlMTQxMWMtMzgyNi00MDk3LWJkMjMtMWNkMTUzNTIxYTkzXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    backdrop: 'https://tse3.mm.bing.net/th/id/OIP.E4JqBUBihK_S6jArQpNmZAHaEK?cb=thfc1falcon4&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 7.5,
    year: '2017',
    genre: 'Comedy',
    type: 'Movie',
    runtime: '109 min',
    overview: 'Two police academy students launch their own investigation after witnessing a kidnapping.',
  },
  {
    id: 14,
    title: 'The Witch: Part 1',
    poster: 'https://m.media-amazon.com/images/S/pv-target-images/c0a59b9c0c8f3629f842a11f229af1b2339c2301e0b83d83cfca9e2441b160ff.jpg',
    backdrop: 'https://thf.bing.com/th/id/OIP.M140bGG9T5pOlaIzHaf64gHaEK?o=7&cb=thfc1falcon4rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    rating: 7.8,
    year: '2018',
    genre: 'Action',
    type: 'Movie',
    runtime: '125 min',
    overview: 'A quiet student with no memory of her past is hunted by people who know what she really is.',
  },
];

const categories = ['All', 'Series', 'Movie', 'Romance', 'Action', 'Crime', 'Fantasy', 'Comedy', 'Thriller'];

function mapShow(show: TmdbShow): WatchItem {
  const firstGenre = show.genre_ids?.[0];

  return {
    id: show.id,
    title: show.name,
    poster: show.poster_path ? `${TMDB_IMAGE_URL}${show.poster_path}` : fallbackImage,
    backdrop: show.backdrop_path ? `${TMDB_BACKDROP_URL}${show.backdrop_path}` : fallbackImage,
    rating: Number(show.vote_average?.toFixed(1) ?? 0),
    year: show.first_air_date?.slice(0, 4) || 'New',
    overview: show.overview || 'Story details are coming soon.',
    genre: firstGenre ? genres[firstGenre] ?? 'K-Drama' : 'K-Drama',
    type: 'Series',
  };
}

function mapMovie(movie: TmdbMovie): WatchItem {
  const firstGenre = movie.genre_ids?.[0];

  return {
    id: movie.id + 1000000,
    title: movie.title,
    poster: movie.poster_path ? `${TMDB_IMAGE_URL}${movie.poster_path}` : fallbackImage,
    backdrop: movie.backdrop_path ? `${TMDB_BACKDROP_URL}${movie.backdrop_path}` : fallbackImage,
    rating: Number(movie.vote_average?.toFixed(1) ?? 0),
    year: movie.release_date?.slice(0, 4) || 'New',
    overview: movie.overview || 'Story details are coming soon.',
    genre: firstGenre ? genres[firstGenre] ?? 'K-Movie' : 'K-Movie',
    type: 'Movie',
  };
}

export default function HomeScreen() {
  const [items, setItems] = useState<WatchItem[]>(fallbackItems);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState<WatchItem | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(Boolean(TMDB_API_KEY));
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchItems = async () => {
    if (!TMDB_API_KEY) {
      setError('Add EXPO_PUBLIC_TMDB_API_KEY to load live Korean movies and series from TMDb.');
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setError('');
      const commonParams = {
        api_key: TMDB_API_KEY,
        with_original_language: 'ko',
        sort_by: 'popularity.desc',
        include_adult: 'false',
        page: '1',
        'vote_count.gte': '80',
      };

      const [seriesResponse, movieResponse] = await Promise.all([
        fetch(`https://api.themoviedb.org/3/discover/tv?${new URLSearchParams(commonParams)}`),
        fetch(`https://api.themoviedb.org/3/discover/movie?${new URLSearchParams(commonParams)}`),
      ]);

      if (!seriesResponse.ok || !movieResponse.ok) {
        throw new Error('Unable to load titles right now.');
      }

      const [seriesData, movieData] = await Promise.all([seriesResponse.json(), movieResponse.json()]);
      setItems([...seriesData.results.map(mapShow), ...movieData.results.map(mapMovie)]);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : 'Unable to load titles right now.');
      setItems(fallbackItems);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.genre === selectedCategory || item.type === selectedCategory;
      const searchableText = `${item.title} ${item.type} ${item.genre} ${item.overview}`.toLowerCase();
      const matchesQuery = !normalizedQuery || searchableText.includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [items, selectedCategory, query]);

  const featuredItem = filteredItems[0] ?? items[0];
  const trendingItems = filteredItems.slice(0, 10);
  const seriesItems = filteredItems.filter((item) => item.type === 'Series').slice(0, 10);
  const movieItems = filteredItems.filter((item) => item.type === 'Movie').slice(0, 10);
  const topRatedItems = [...filteredItems].sort((a, b) => b.rating - a.rating).slice(0, 10);

  const refresh = () => {
    setRefreshing(true);
    fetchItems();
  };

  

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#ff375f" />}>
        <View style={styles.hero}>
          <Image source={{ uri: featuredItem.backdrop }} style={styles.heroImage} contentFit="cover" />
          <View style={styles.heroTint} />
          <View style={styles.heroShade} />
          <View style={styles.heroContent}>
            <Text style={styles.brand}>KDrama Stream</Text>
            <Text style={styles.heroTitle}>{featuredItem.title}</Text>
            <Text style={styles.heroMeta}>
              {featuredItem.type} / {featuredItem.year} / {featuredItem.genre} / {featuredItem.rating.toFixed(1)}
            </Text>
            <Text style={styles.heroOverview} numberOfLines={3}>
              {featuredItem.overview}
            </Text>
            <Pressable style={styles.watchButton} onPress={() => setSelectedItem(featuredItem)}>
              <Text style={styles.watchButtonText}>View details</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.main}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search movies or series"
            placeholderTextColor="#8d92a1"
            style={styles.search}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
            {categories.map((category) => {
              const selected = selectedCategory === category;

              return (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[styles.categoryChip, selected && styles.categoryChipActive]}>
                  <Text style={[styles.categoryText, selected && styles.categoryTextActive]}>{category}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {loading ? (
            <View style={styles.statusBox}>
              <ActivityIndicator color="#ff375f" />
              <Text style={styles.statusText}>Loading available Korean movies and series...</Text>
            </View>
          ) : null}

          {error ? <Text style={styles.notice}>{error}</Text> : null}

          <ContentRow title="Trending Now" items={trendingItems} onSelect={setSelectedItem} />
          <ContentRow title="K-Drama Series" items={seriesItems} onSelect={setSelectedItem} />
          <ContentRow title="K-Movies" items={movieItems} onSelect={setSelectedItem} compact />
          <ContentRow title="Top Rated" items={topRatedItems} onSelect={setSelectedItem} compact />

          {!filteredItems.length && !loading ? (
            <View style={styles.statusBox}>
              <Text style={styles.statusText}>No movies or series matched your search.</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <DetailsModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </>
  );
}

function ContentRow({
  title,
  items,
  compact = false,
  onSelect,
}: {
  title: string;
  items: WatchItem[];
  compact?: boolean;
  onSelect: (item: WatchItem) => void;
}) {
  if (!items.length) {
    return null;
  }

  return (
    <View style={styles.rowSection}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.contentList}
        renderItem={({ item }) => <ContentCard item={item} compact={compact} onPress={() => onSelect(item)} />}
      />
    </View>
  );
}

function ContentCard({
  item,
  compact,
  onPress,
}: {
  item: WatchItem;
  compact: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.card, compact && styles.compactCard]} onPress={onPress}>
      <Image source={{ uri: item.poster }} style={styles.poster} contentFit="cover" />
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.cardMeta}>
          {item.type} / {item.year}
        </Text>
        <Text style={styles.rating}>Star {item.rating.toFixed(1)}</Text>
      </View>
    </Pressable>
  );
}

function DetailsModal({ item, onClose }: { item: WatchItem | null; onClose: () => void }) {
  if (!item) {
    return null;
  }

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.detailSheet}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.detailHero}>
              <Image source={{ uri: item.backdrop }} style={styles.detailImage} contentFit="cover" />
              <View style={styles.detailTint} />
              <Pressable style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeButtonText}>Close</Text>
              </Pressable>
            </View>

            <View style={styles.detailBody}>
              <Text style={styles.detailType}>{item.type}</Text>
              <Text style={styles.detailTitle}>{item.title}</Text>
              <Text style={styles.detailMeta}>
                {item.year} / {item.genre} / {item.rating.toFixed(1)}
              </Text>
              <View style={styles.detailFacts}>
                <View style={styles.factBox}>
                  <Text style={styles.factLabel}>{item.type === 'Series' ? 'Episodes' : 'Runtime'}</Text>
                  <Text style={styles.factValue}>{item.episodes ?? item.runtime ?? 'TBA'}</Text>
                </View>
                <View style={styles.factBox}>
                  <Text style={styles.factLabel}>Audio</Text>
                  <Text style={styles.factValue}>Korean</Text>
                </View>
                <View style={styles.factBox}>
                  <Text style={styles.factLabel}>Subtitle</Text>
                  <Text style={styles.factValue}>English</Text>
                </View>
              </View>
              <Text style={styles.detailOverview}>{item.overview}</Text>
              <Pressable style={styles.primaryAction}>
                <Text style={styles.primaryActionText}>Add to watchlist</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0b0c12',
  },
  content: {
    paddingBottom: 40,
  },
  hero: {
    height: 520,
    overflow: 'hidden',
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
  },
  heroTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 12, 18, 0.18)',
  },
  heroShade: {
    backgroundColor: 'rgba(11, 12, 18, 0.82)',
    bottom: 0,
    height: 270,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 22,
    paddingBottom: 34,
  },
  brand: {
    color: '#ff375f',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0,
    marginBottom: 10,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 38,
    fontWeight: '900',
    lineHeight: 42,
  },
  heroMeta: {
    color: '#d9dce8',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 10,
  },
  heroOverview: {
    color: '#f1f3f8',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 12,
    maxWidth: 520,
  },
  watchButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#ff375f',
    borderRadius: 6,
    marginTop: 18,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  watchButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  main: {
    gap: 18,
    paddingHorizontal: 18,
  },
  search: {
    backgroundColor: '#191b24',
    borderColor: '#2b2e3a',
    borderRadius: 8,
    borderWidth: 1,
    color: '#ffffff',
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 16,
  },
  categoryList: {
    gap: 10,
    paddingRight: 18,
  },
  categoryChip: {
    alignItems: 'center',
    borderColor: '#333747',
    borderRadius: 6,
    borderWidth: 1,
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  categoryChipActive: {
    backgroundColor: '#ffffff',
    borderColor: '#ffffff',
  },
  categoryText: {
    color: '#d7dae5',
    fontSize: 14,
    fontWeight: '700',
  },
  categoryTextActive: {
    color: '#11131a',
  },
  statusBox: {
    alignItems: 'center',
    backgroundColor: '#151720',
    borderRadius: 8,
    gap: 10,
    justifyContent: 'center',
    minHeight: 84,
    padding: 16,
  },
  statusText: {
    color: '#d7dae5',
    fontSize: 14,
    textAlign: 'center',
  },
  notice: {
    color: '#f5b8c4',
    fontSize: 13,
    lineHeight: 19,
  },
  rowSection: {
    gap: 12,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
  },
  contentList: {
    gap: 14,
    paddingRight: 18,
  },
  card: {
    backgroundColor: '#171922',
    borderRadius: 8,
    overflow: 'hidden',
    width: 156,
  },
  compactCard: {
    width: 138,
  },
  poster: {
    aspectRatio: 2 / 3,
    backgroundColor: '#262a36',
    width: '100%',
  },
  cardBody: {
    gap: 5,
    minHeight: 104,
    padding: 10,
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 19,
  },
  cardMeta: {
    color: '#aeb4c4',
    fontSize: 12,
    fontWeight: '600',
  },
  rating: {
    color: '#ffcf5a',
    fontSize: 12,
    fontWeight: '800',
  },
  modalOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  detailSheet: {
    backgroundColor: '#0f1118',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    maxHeight: '88%',
    overflow: 'hidden',
  },
  detailHero: {
    height: 250,
  },
  detailImage: {
    ...StyleSheet.absoluteFillObject,
  },
  detailTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 17, 24, 0.34)',
  },
  closeButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(12, 13, 19, 0.78)',
    borderRadius: 6,
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: 14,
    position: 'absolute',
    right: 16,
    top: 16,
  },
  closeButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  detailBody: {
    gap: 12,
    padding: 20,
  },
  detailType: {
    color: '#ff375f',
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  detailTitle: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 34,
  },
  detailMeta: {
    color: '#d9dce8',
    fontSize: 14,
    fontWeight: '700',
  },
  detailFacts: {
    flexDirection: 'row',
    gap: 10,
  },
  factBox: {
    backgroundColor: '#191b24',
    borderRadius: 8,
    flex: 1,
    minHeight: 68,
    justifyContent: 'center',
    padding: 10,
  },
  factLabel: {
    color: '#8d92a1',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  factValue: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
  detailOverview: {
    color: '#f1f3f8',
    fontSize: 15,
    lineHeight: 23,
  },
  primaryAction: {
    alignItems: 'center',
    backgroundColor: '#ff375f',
    borderRadius: 6,
    justifyContent: 'center',
    minHeight: 46,
    marginTop: 4,
  },
  primaryActionText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
  },
});
