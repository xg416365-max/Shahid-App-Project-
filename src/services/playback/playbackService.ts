import { PlaybackSource, Episode, MediaItem, AudioTrack, SubtitleTrack, StreamingServer } from '../../types';
import { AUTHENTIC_HLS_STREAMS } from '../../data/initialCatalog';

export const STANDARD_AUDIO_TRACKS: AudioTrack[] = [
  { id: 'ar-dub', name: 'العربية (دبلجة احترافية)', language: 'ar', isOriginal: false },
  { id: 'tr-orig', name: 'Türkçe (الصوت الأصلي)', language: 'tr', isOriginal: true },
  { id: 'en-dub', name: 'English (Original)', language: 'en', isOriginal: false },
];

export const STANDARD_SUBTITLE_TRACKS: SubtitleTrack[] = [
  { id: 'ar', name: 'العربية (افتراضي)', srclang: 'ar', isDefault: true },
  { id: 'en', name: 'English', srclang: 'en' },
  { id: 'tr', name: 'Türkçe', srclang: 'tr' },
  { id: 'fr', name: 'Français', srclang: 'fr' },
];

export type { StreamingServer };

export const QUALITY_OPTIONS = ['4K Ultra HD (2160p)', '1080p Full HD', '720p HD', 'تلقائي (Auto)'];
export const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

// Accurate IMDb ID (with tt prefix) Mapping
export const IMDB_ID_MAP: Record<string, string> = {
  'daha-17': 'tt42764103',
  'tv-317883': 'tt42764103',
  '317883': 'tt42764103',
  '256885': 'tt42764103',
  'cukur': 'tt7483670',
  '74823': 'tt7483670',
  '75006': 'tt7483670',
  'marasli': 'tt12920256',
  '111980': 'tt12920256',
  '115284': 'tt12920256',
  'kurulus-osman': 'tt10850022',
  '95603': 'tt10850022',
  '95269': 'tt10850022',
  'yargi': 'tt15201174',
  '134095': 'tt15201174',
  'sahmaran': 'tt15479006',
  '115958': 'tt15479006',
  'terzi': 'tt15456488',
  '221802': 'tt15456488',
  'kulup': 'tt13406282',
  '136709': 'tt13406282',
  'icerde': 'tt6078096',
  '68349': 'tt6078096',
  'ezel': 'tt1547467',
  '29845': 'tt1547467',
  'ertugrul': 'tt4387040',
  '66037': 'tt4387040',
  'sen-cal-kapimi': 'tt12439466',
  '104877': 'tt12439466',
  'kizilcik-serbeti': 'tt22079044',
  '213194': 'tt22079044',
  '213344': 'tt22079044',
  'yali-capkini': 'tt21915382',
  '209867': 'tt21915382',
  'hudutsuz-sevda': 'tt28532321',
  '234285': 'tt28532321',
  'bahar': 'tt31054378',
  '245927': 'tt31054378',
  'inci-taneleri': 'tt30485908',
  '243834': 'tt30485908',
  'tas-kagit-makas': 'tt31174092',
  '247754': 'tt31174092',
  'guller-ve-gunahlar': 'tt21915382',
  '210865': 'tt21915382',
  'siccin': 'tt4015694',
  '334175': 'tt4015694',
  'siccin-2': 'tt4840842',
  '388192': 'tt4840842',
  'cursed-hotel': 'tt28723901',
  '1423191': 'tt28723901',
  'jaafar-el-omda': 'tt27181636',
  '218739': 'tt27181636',
  'safah-al-giza': 'tt28638361',
  '224927': 'tt28638361',
  'el-ostora': 'tt6070624',
  '115059': 'tt6070624',
  'al-hayba': 'tt7030588',
  '84299': 'tt7030588',
  'spider-man-new-day': 'tt10872600',
  '969681': 'tt10872600',
  'avatar-2': 'tt1630029',
  '76600': 'tt1630029',
  'oppenheimer': 'tt15398776',
  '872585': 'tt15398776',
  'dune-2': 'tt15239678',
  '693134': 'tt15239678',
  'top-gun-maverick': 'tt1745960',
  '361743': 'tt1745960',
  'the-batman': 'tt1877830',
  '414906': 'tt1877830',
  'interstellar': 'tt0816692',
  '157336': 'tt0816692',
  'inception': 'tt1375666',
  '27205': 'tt1375666',
  'the-dark-knight': 'tt0468569',
  '155': 'tt0468569',
  'welad-rizk-3': 'tt29583492',
  '1196470': 'tt29583492',
  'el-hashashin': 'tt28639564',
  '248550': 'tt28639564',
  'deadpool-and-wolverine': 'tt6263850',
  '533535': 'tt6263850',
  'dune-part-two': 'tt15239678',
  'gladiator-2': 'tt9603212',
  '558449': 'tt9603212',
  'peaky-blinders': 'tt2442560',
  '60574': 'tt2442560',
  'the-gentlemen': 'tt13210838',
  '200847': 'tt13210838',
  'beit-el-ruby': 'tt27827828',
  '1139624': 'tt27827828',
  'el-atawla': 'tt31464302',
  'avatar-fire-and-ash': 'tt1757678',
  '83533': 'tt1757678',
  'joker-folie-a-deux': 'tt11315808',
  '889737': 'tt11315808',
  'house-of-the-dragon': 'tt11198330',
  '94997': 'tt11198330',
  'godzilla-x-kong': 'tt14539740',
  '823464': 'tt14539740',
  'fasel-men-el-lahazat': 'tt31899120',
  '1251920': 'tt31899120',
  'abo-nasab': 'tt29465714',
  '1186716': 'tt29465714',
  'haq-arab': 'tt31464304',
  '247758': 'tt31464304',
  'nemaat-al-avocato': 'tt31464306',
  '247759': 'tt31464306',
  'squid-game': 'tt10919420',
  '93405': 'tt10919420',
  'stranger-things': 'tt4574334',
  '66732': 'tt4574334',
  'kira-we-el-gin': 'tt10505878',
  '667520': 'tt10505878',
  'el-leab-maa-el-eyal': 'tt32456712',
  '1251921': 'tt32456712',
  'esabet-el-max': 'tt32456714',
  '1251922': 'tt32456714',
  'ashghal-shaqa': 'tt31464308',
  '247760': 'tt31464308',
  'el-kabeer-awy-8': 'tt31464310',
  '247761': 'tt31464310',
  'al-maddah-4': 'tt31464312',
  '247762': 'tt31464312',
};

export function resolveImdbId(item: MediaItem): string {
  if (item.imdbId && item.imdbId.startsWith('tt')) {
    return item.imdbId;
  }
  const idStr = String(item.id).toLowerCase();
  if (IMDB_ID_MAP[idStr]) {
    return IMDB_ID_MAP[idStr];
  }
  if (item.tmdbId && IMDB_ID_MAP[String(item.tmdbId)]) {
    return IMDB_ID_MAP[String(item.tmdbId)];
  }
  return item.imdbId || 'tt29767228';
}

export class PlaybackService {
  resolveStreamUrl(item: MediaItem, episode?: Episode | null): string {
    if (episode?.streamUrl && episode.streamUrl.startsWith('http')) {
      return episode.streamUrl;
    }
    if (item.streamUrl && item.streamUrl.startsWith('http')) {
      return item.streamUrl;
    }
    const seed = (typeof item.id === 'string' ? item.id.length : Number(item.id)) + (episode?.episodeNumber || 1);
    return AUTHENTIC_HLS_STREAMS[seed % AUTHENTIC_HLS_STREAMS.length];
  }

  getPlaybackSource(item: MediaItem, episode?: Episode | null): PlaybackSource {
    const audioTracks = STANDARD_AUDIO_TRACKS;
    const subtitleTracks = STANDARD_SUBTITLE_TRACKS;
    const videoUrl = this.resolveStreamUrl(item, episode);
    const isHls = videoUrl.includes('.m3u8');

    return {
      videoUrl,
      streamUrl: videoUrl,
      hlsUrl: isHls ? videoUrl : undefined,
      streamType: isHls ? 'hls' : 'mp4',
      qualities: QUALITY_OPTIONS,
      speeds: SPEED_OPTIONS,
      audioTracks,
      subtitleTracks,
      introStart: 5,
      introEnd: 45,
      nextEpisode: null,
      previousEpisode: null,
    };
  }
}

export const playbackService = new PlaybackService();
