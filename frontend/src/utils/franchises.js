import { getTitle, getYear, tmdbFetch } from './tmdb';

// A leading + expands the anchor film's TMDB collection. Other rows use an
// explicit watch order so that cross-series entries and TV shows can be included.
// A trailing #ID pins a title whose TMDB name or release year differs from ours.
const catalog = `
The Marvel Cinematic Universe (MCU)|Iron Man@2008;The Incredible Hulk@2008;Iron Man 2@2010;Thor@2011;Captain America: The First Avenger@2011;The Consultant@2011#76122;A Funny Thing Happened on the Way to Thor's Hammer@2011#76535;The Avengers@2012;Item 47@2012;Iron Man 3@2013;Thor: The Dark World@2013;Agent Carter@2013;All Hail the King@2014#253980;Captain America: The Winter Soldier@2014;Guardians of the Galaxy@2014;tv:Agent Carter@2015#61550;tv:Daredevil@2015#61889;Avengers: Age of Ultron@2015;Ant-Man@2015;tv:Jessica Jones@2015#38472;Captain America: Civil War@2016;Team Thor@2016#413279;tv:Luke Cage@2016#62126;Doctor Strange@2016;Team Thor: Part 2@2017#441829;tv:Iron Fist@2017#62127;Guardians of the Galaxy Vol. 2@2017;Spider-Man: Homecoming@2017;tv:The Defenders@2017#62285;Thor: Ragnarok@2017;tv:The Punisher@2017#67178;Black Panther@2018;Team Darryl@2018#505945;Avengers: Infinity War@2018;Ant-Man and the Wasp@2018;Captain Marvel@2019;Avengers: Endgame@2019;Spider-Man: Far From Home@2019;Peter's To-Do List@2019#758025;tv:WandaVision@2021;tv:The Falcon and the Winter Soldier@2021;tv:Loki@2021;Black Widow@2021;tv:What If...?@2021;Shang-Chi and the Legend of the Ten Rings@2021;Eternals@2021;tv:Hawkeye@2021;Spider-Man: No Way Home@2021;tv:Moon Knight@2022;Doctor Strange in the Multiverse of Madness@2022;tv:Ms. Marvel@2022;Thor: Love and Thunder@2022;tv:I Am Groot@2022#232125;tv:She-Hulk: Attorney at Law@2022;Werewolf by Night@2022;Black Panther: Wakanda Forever@2022;The Guardians of the Galaxy Holiday Special@2022;Ant-Man and the Wasp: Quantumania@2023;Guardians of the Galaxy Vol. 3@2023;tv:Secret Invasion@2023;The Marvels@2023;tv:Echo@2024;Deadpool & Wolverine@2024;tv:Agatha All Along@2024;Captain America: Brave New World@2025;tv:Daredevil: Born Again@2025;Thunderbolts*@2025;tv:Ironheart@2025;The Fantastic 4: First Steps@2025;tv:Eyes of Wakanda@2025#241388;tv:Marvel Zombies@2025#138505;tv:Wonder Man@2026;The Punisher: One Last Kill@2026#1439930;Spider-Man: Brand New Day@2026#969681;tv:VisionQuest@2026#213375;Avengers: Doomsday@2026#1003596;Avengers: Secret Wars@2027#1003598
The Complete DCEU Saga|Man of Steel@2013;Batman v Superman: Dawn of Justice@2016#209112;Suicide Squad@2016;Wonder Woman@2017;Justice League@2017;Aquaman@2018;Shazam!@2019;Birds of Prey@2020#495764;Wonder Woman 1984@2020;Zack Snyder's Justice League@2021;The Suicide Squad@2021;tv:Peacemaker@2022;Black Adam@2022;Shazam! Fury of the Gods@2023;The Flash@2023;Blue Beetle@2023;Aquaman and the Lost Kingdom@2023
Maddock Horror Comedy Universe (MHCU)|Stree@2018;Roohi@2021;Bhediya@2022;Munjya@2024;Stree 2@2024;Thamma@2025
James Gunn's DCU|tv:Creature Commandos@2024;Superman@2025;tv:Peacemaker@2022;Supergirl@2026;tv:Lanterns@2026#95350;Clayface@2026#1400940;Man of Tomorrow@2027#1523140
YRF Spy Universe|Ek Tha Tiger@2012;Tiger Zinda Hai@2017;War@2019;Pathaan@2023;Tiger 3@2023;War 2@2025;Alpha@2026#1122030
Star Wars Collection|Star Wars@1977;The Empire Strikes Back@1980;Return of the Jedi@1983;Star Wars: Episode I - The Phantom Menace@1999;Star Wars: Episode II - Attack of the Clones@2002;Star Wars: Episode III - Revenge of the Sith@2005;Star Wars: The Clone Wars@2008;tv:Star Wars: The Clone Wars@2008;tv:Star Wars Rebels@2014;Star Wars: The Force Awakens@2015;Rogue One: A Star Wars Story@2016;Star Wars: The Last Jedi@2017;Solo: A Star Wars Story@2018;tv:Star Wars Resistance@2018#79093;tv:The Mandalorian@2019;Star Wars: The Rise of Skywalker@2019;tv:Star Wars: The Bad Batch@2021;tv:The Book of Boba Fett@2021;tv:Obi-Wan Kenobi@2022;tv:Andor@2022;tv:Star Wars: Tales of the Jedi@2022#203085;tv:Star Wars: Young Jedi Adventures@2023#202998;tv:Ahsoka@2023;tv:Star Wars: Tales of the Empire@2024#251091;tv:The Acolyte@2024;tv:Star Wars: Skeleton Crew@2024;tv:Star Wars: Tales of the Underworld@2025#288055;tv:Star Wars: Maul - Shadow Lord@2026#289219;The Mandalorian and Grogu@2026#1228710;Star Wars: Starfighter@2027#1417668
Before Trilogy|Before Sunrise@1995;Before Sunset@2004;Before Midnight@2013
Lokesh Cinematic Universe (LCU)|Kaithi@2019;Vikram@2022;Leo@2023#949229
The Dune Universe|+Dune@2021;tv:Dune: Prophecy@2024;Dune@1984#841;tv:Frank Herbert's Dune@2000#19566;tv:Frank Herbert's Children of Dune@2003#9156
DC Animated Movie Universe (DCAMU)|Justice League: The Flashpoint Paradox@2013;Justice League: War@2014;Son of Batman@2014;Justice League: Throne of Atlantis@2015;Batman vs. Robin@2015;Batman: Bad Blood@2016;Justice League vs. Teen Titans@2016;Justice League Dark@2017;Teen Titans: The Judas Contract@2017;Suicide Squad: Hell to Pay@2018;Constantine: City of Demons - The Movie@2018#539517;The Death of Superman@2018;Reign of the Supermen@2019;Batman: Hush@2019;Wonder Woman: Bloodlines@2019;Justice League Dark: Apokolips War@2020;Constantine: The House of Mystery@2022#791348
Rohit Shetty's Cop Universe|Singham@2011;Singham Returns@2014;Simmba@2018;Sooryavanshi@2021;tv:Indian Police Force@2024;Singham Again@2024
Nasuverse|tv:Fate/stay night@2006;The Garden of Sinners: Overlooking View@2007;The Garden of Sinners: A Study in Murder - Part 1@2007#23151;The Garden of Sinners: Remaining Sense of Pain@2008#23153;The Garden of Sinners: The Hollow Shrine@2008#23154;The Garden of Sinners: Paradox Spiral@2008#23155;The Garden of Sinners: Oblivion Recording@2008#23166;The Garden of Sinners: A Study in Murder - Part 2@2009#23167;The Garden of Sinners: Epilogue@2010#47747;tv:Fate/Zero@2011;The Garden of Sinners: Future Gospel@2013#212156;The Garden of Sinners: Future Gospel - Extra Chorus@2013#253987;tv:Fate/stay night [Unlimited Blade Works]@2014;Fate/stay night: Heaven's Feel I. Presage Flower@2017;Fate/stay night: Heaven's Feel II. Lost Butterfly@2019;Fate/stay night: Heaven's Feel III. Spring Song@2020;tv:Tsukihime, Lunar Legend@2003#13915;Fate/Grand Order: First Order@2016#428142;tv:Fate/Apocrypha@2017#72304;tv:Fate/Extra Last Encore@2018#76123;tv:Fate/Grand Order Absolute Demonic Front: Babylonia@2019#90677;Fate/Grand Order Final Singularity: Grand Temple of Time - Solomon@2021#829920;tv:Fate/strange Fake@2024#229858
The World Of Harry Potter|+Harry Potter and the Philosopher's Stone@2001;+Fantastic Beasts and Where to Find Them@2016;tv:Harry Potter@2026#224377
DC's Tomorrowverse|Superman: Man of Tomorrow@2020;Justice Society: World War II@2021;Batman: The Long Halloween, Part One@2021;Batman: The Long Halloween, Part Two@2021;Green Lantern: Beware My Power@2022;Legion of Super-Heroes@2023;Justice League: Warworld@2023;Justice League: Crisis on Infinite Earths Part One@2024;Justice League: Crisis on Infinite Earths Part Two@2024;Justice League: Crisis on Infinite Earths Part Three@2024
CW's Arrowverse|tv:Arrow@2012;tv:The Flash@2014;tv:Constantine@2014;tv:Vixen@2015#62125;tv:Supergirl@2015;tv:DC's Legends of Tomorrow@2016;tv:Freedom Fighters: The Ray@2017#75486;tv:Black Lightning@2018;tv:Batwoman@2019
The Minions Franchise|+Despicable Me@2010;+Minions@2015
The Baahubali Universe|Baahubali: The Beginning@2015#256040;Baahubali 2: The Conclusion@2017#350312;tv:Baahubali: The Lost Legends@2017;tv:Baahubali: Crown of Blood@2024;Baahubali: The Epic@2025#1511417;tv:Baahubali: The Torchbearer@2026#326122
The Jurassic Franchise|+Jurassic Park@1993;+Jurassic World@2015;tv:Jurassic World Camp Cretaceous@2020;tv:Jurassic World: Chaos Theory@2024;Jurassic World Rebirth@2025;Battle at Big Rock@2019#630322
Monsterverse Collection|Godzilla@2014;Kong: Skull Island@2017;Godzilla: King of the Monsters@2019;Godzilla vs. Kong@2021;tv:Skull Island@2023;tv:Monarch: Legacy of Monsters@2023;Godzilla x Kong: The New Empire@2024;Godzilla x Kong: Supernova@2027#1288438
Monogatari|tv:Monogatari@2009;Kizumonogatari Part 1: Tekketsu@2016;Kizumonogatari Part 2: Nekketsu@2016;Kizumonogatari Part 3: Reiketsu@2017;Kizumonogatari: Koyomi Vamp@2024#1189199
Evangelion Collection|tv:Neon Genesis Evangelion@1995;Neon Genesis Evangelion: Death & Rebirth@1997#21832;The End of Evangelion@1997#18491;Revival of Evangelion@1998#54270;Evangelion: Death (True)²@1998#857862;+Evangelion: 1.0 You Are (Not) Alone@2007
The Fast and The Furious Series|+The Fast and the Furious@2001;Fast & Furious Presents: Hobbs & Shaw@2019;tv:Fast & Furious Spy Racers@2019#95594
The John Wick Universe|+John Wick@2014;tv:The Continental: From the World of John Wick@2023;Ballerina@2025
Heists of Lupin The Third|tv:Lupin the Third@1971#31572;+Lupin the Third: The Mystery of Mamo@1978#30143;Lupin the Third: The Castle of Cagliostro@1979#15371;Lupin the Third: The First@2019#614587;tv:Lupin the Third: The Woman Called Fujiko Mine@2012#45860;Lupin the Third: Jigen's Gravestone@2014#260516;Lupin the Third: Goemon's Blood Spray@2017#456611;Lupin the Third: Fujiko's Lie@2019#587870;Lupin the Third: The Immortal Bloodline@2025#1395140
One Piece Movies Collection|+One Piece: The Movie@2000;One Piece Film: Red@2022;One Piece 3D: Straw Hat Chase@2011#79082
Stories of Toy Story|+Toy Story@1995;Lightyear@2022
The Shrekverse|+Shrek@2001;+Puss in Boots@2011;Shrek 5@2027#421892
Child's Play Franchise (The Chucky Collection)|+Child's Play@1988;Child's Play@2019;tv:Chucky@2021
The Tom and Jerry Stories|Puss Gets the Boot@1940;tv:The Tom and Jerry Show@1975#7842;tv:The Tom and Jerry Comedy Show@1980#14705;tv:Tom & Jerry Kids Show@1990#4274;Tom and Jerry: The Movie@1992;Tom and Jerry: The Magic Ring@2002;Tom and Jerry Blast Off to Mars!@2005#21078;Tom and Jerry: The Fast and the Furry@2005#42246;Tom and Jerry: Shiver Me Whiskers@2006#60293;Tom and Jerry: A Nutcracker Tale@2007#24696;Tom and Jerry Meet Sherlock Holmes@2010#43956;Tom and Jerry's Giant Adventure@2013#199753;tv:The Tom and Jerry Show@2014#47480;Tom & Jerry@2021;Tom and Jerry: Snowman's Land@2022#1018403
The Evil Dead Series|+The Evil Dead@1981#764;+Evil Dead@2013;tv:Ash vs Evil Dead@2015;Evil Dead Rise@2023
The Predator Collection|+Predator@1987;Prey@2022;Predator: Killer of Killers@2025;Predator: Badlands@2025;+AVP: Alien vs. Predator@2004#395
The Star Trek Collection|tv:Star Trek@1966;tv:Star Trek: The Animated Series@1973#1992;+Star Trek: The Motion Picture@1979;tv:Star Trek: The Next Generation@1987;tv:Star Trek: Deep Space Nine@1993#580;+Star Trek: Generations@1994;tv:Star Trek: Voyager@1995#1855;tv:Star Trek: Enterprise@2001#314;+Star Trek@2009;tv:Star Trek: Discovery@2017;tv:Star Trek: Short Treks@2018#82491;tv:Star Trek: Picard@2020;tv:Star Trek: Lower Decks@2020#85948;tv:Star Trek: Prodigy@2021#106393;tv:Star Trek: Strange New Worlds@2022;Star Trek: Section 31@2025#1114894;tv:Star Trek: Starfleet Academy@2026#223530
The Pokemon Collection|tv:Pokémon@1997;+Pokémon: The First Movie@1998;+Pokémon: Jirachi Wish Maker@2003#36218;+Pokémon: The Rise of Darkrai@2007#25961;+Pokémon the Movie: Black - Victini and Reshiram@2011#115223;+Pokémon the Movie: Diancie and the Cocoon of Destruction@2014#303903;+Pokémon the Movie: I Choose You!@2017#436931;Pokémon Detective Pikachu@2019;Pokémon the Movie: Mewtwo Strikes Back - Evolution@2019#571891;tv:Pokémon Horizons@2023#220150;tv:Pokémon Origins@2013#61295;tv:Pokémon Generations@2016#67882;tv:Pokémon: Twilight Wings@2020#96420;tv:Pokémon Evolutions@2021#132636;tv:Pokémon Concierge@2023#221301
The Doraemon Collection|tv:Doraemon@1979;+Doraemon: Nobita's Dinosaur@1980;tv:Doraemon@2005;+Stand by Me Doraemon@2014
The Dungeons & Dragons Collection|tv:Dungeons & Dragons@1983;+Dungeons & Dragons@2000;Dungeons & Dragons: Honor Among Thieves@2023
The Terminator Franchise|+The Terminator@1984;tv:Terminator: The Sarah Connor Chronicles@2008;tv:Terminator Zero@2024
The Violence Jack Collection|Violence Jack: Harlem Bomber@1986#59332;Violence Jack: Evil Town@1988;Violence Jack: Hell's Wind@1990
Godzilla Singular Point Franchise|tv:Godzilla Singular Point@2021
The Ben 10 Collection|tv:Ben 10@2005;Ben 10: Secret of the Omnitrix@2007;Ben 10: Race Against Time@2007;tv:Ben 10: Alien Force@2008;Ben 10: Alien Swarm@2009;tv:Ben 10: Ultimate Alien@2010;Ben 10 / Generator Rex: Heroes United@2011#402200;Ben 10: Destroy All Aliens@2012#96826;tv:Ben 10: Omniverse@2012;tv:Ben 10@2016;Ben 10 vs. the Universe: The Movie@2020#724475
Friday The 13th Series|+Friday the 13th@1980;Freddy vs. Jason@2003;Friday the 13th@2009
The ALIEN Franchise|+Alien@1979;+Prometheus@2012;Alien: Romulus@2024;tv:Alien: Earth@2025;+AVP: Alien vs. Predator@2004#395
The Purge Series|+The Purge@2013;tv:The Purge@2018
The World of Transformers|+Transformers@2007;Bumblebee@2018;Transformers: Rise of the Beasts@2023;Transformers One@2024;tv:The Transformers@1984#4269;The Transformers: The Movie@1986#1857;tv:Beast Wars: Transformers@1996#958;tv:Transformers: Prime@2010#32910;tv:Transformers: EarthSpark@2022#157747
The SCREAM Franchise|+Scream@1996;tv:Scream: The TV Series@2015
The SAW Franchise|+Saw@2004;Spiral: From the Book of Saw@2021
The Pirates of the Caribbean Series|+Pirates of the Caribbean: The Curse of the Black Pearl@2003
The Rambo Series|+First Blood@1982
The Halloween Franchise|+Halloween@1978;+Halloween@2007;+Halloween@2018
The Cars Franchise|+Cars@2006;+Planes@2013;tv:Cars on the Road@2022
365 Days Trilogy|+365 Days@2020
The After Franchise|+After@2019
To All The Boys Franchise|+To All the Boys I've Loved Before@2018;tv:XO, Kitty@2023
The Conjuring Universe|+The Conjuring@2013;+Annabelle@2014;+The Nun@2018;The Curse of La Llorona@2019
The Final Destination Series|+Final Destination@2000
The Hobbit & LOTR Universe|+The Lord of the Rings: The Fellowship of the Ring@2001;+The Hobbit: An Unexpected Journey@2012;tv:The Lord of the Rings: The Rings of Power@2022;The Lord of the Rings: The War of the Rohirrim@2024;The Lord of the Rings: The Hunt for Gollum@2027#1090869
The Adventures of Captain Harlock|tv:Space Pirate Captain Harlock@1978;Space Pirate Captain Harlock: Mystery of the Arcadia@1978#394253;Arcadia of My Youth@1982;tv:Captain Herlock: The Endless Odyssey@2002#61155;Harlock: Space Pirate@2013#192577
The Rocky Universe|+Rocky@1976;+Creed@2015
The Mission: Impossible Series|+Mission: Impossible@1996
Live Action Kenshin Films|+Rurouni Kenshin Part I: Origins@2012
The Wrong Turn Series|+Wrong Turn@2003;Wrong Turn@2021
Cases of The Texas Chainsaw Massacres|+The Texas Chain Saw Massacre@1974;+The Texas Chainsaw Massacre@2003;Texas Chainsaw 3D@2013;Leatherface@2017;Texas Chainsaw Massacre@2022
The James Bond Collection|+Dr. No@1962;Casino Royale@1967;Never Say Never Again@1983
The Omen Collection|+The Omen@1976;The Omen@2006;The First Omen@2024
The Big Bang Theory Franchise|tv:The Big Bang Theory@2007;tv:Young Sheldon@2017;tv:Georgie & Mandy's First Marriage@2024;tv:Stuart Fails to Save the Universe@2026#287620
The Apu Trilogy|Pather Panchali@1955;Aparajito@1956;Apur Sansar@1959#896
Partition Trilogy|Meghe Dhaka Tara@1960#59239;Komal Gandhar@1961#167124;Subarnarekha@1965#86303
Three Color Trilogy|Three Colors: Blue@1993;Three Colors: White@1994;Three Colors: Red@1994
Human Condition Trilogy|The Human Condition I: No Greater Love@1959;The Human Condition II: Road to Eternity@1959;The Human Condition III: A Soldier's Prayer@1961
The Vengeance Trilogy|Sympathy for Mr. Vengeance@2002#4689;Oldboy@2003;Lady Vengeance@2005
Index Franchise|tv:A Certain Magical Index@2008;tv:A Certain Scientific Railgun@2009;A Certain Magical Index: The Miracle of Endymion@2013;tv:A Certain Scientific Accelerator@2019
Dollars Trilogy|A Fistful of Dollars@1964;For a Few Dollars More@1965;The Good, the Bad and the Ugly@1966
The Vampire Diaries Universe|tv:The Vampire Diaries@2009;tv:The Originals@2013;tv:Legacies@2018
The Twilight Saga|+Twilight@2008
50 Shades Trilogy|+Fifty Shades of Grey@2015
The Culpables series|+My Fault@2023;+My Fault: London@2025#1294203;Your Fault: London@2026#1477317;Our Fault: London@2027#1477319
The Sniper Collection|+Sniper@1993
The Jumanji World|+Jumanji@1995;Zathura: A Space Adventure@2005;Jumanji: Welcome to the Jungle@2017;Jumanji: The Next Level@2019;tv:Jumanji@1996#2118
The Blade Runner Universe|Blade Runner@1982;2036: Nexus Dawn@2017;2048: Nowhere to Run@2017;Blade Runner: Black Out 2022@2017;Blade Runner 2049@2017;tv:Blade Runner: Black Lotus@2021;tv:Blade Runner 2099@2026#171802
Sony's Spider-Man Universe|+Venom@2018;Morbius@2022;Madame Web@2024;Kraven the Hunter@2024
The Mummy Collection (Rick O'Connell Series)|+The Mummy@1999;+The Scorpion King@2002#9334
The Death Race Franchise|Death Race 2000@1975;+Death Race@2008;Death Race 2050@2017
The Spy Kids Collection|+Spy Kids@2001;Spy Kids: Armageddon@2023;tv:Spy Kids: Mission Critical@2018#78938
The M3GAN (MEGAN) Franchise|M3GAN@2022;M3GAN 2.0@2025
Sam Raimi's Spider-Man Trilogy|Spider-Man@2002;Spider-Man 2@2004;Spider-Man 3@2007
The Matrix Franchise|+The Matrix@1999;The Animatrix@2003
The Ocean's Universe|+Ocean's Eleven@2001;Ocean's Eight@2018
The Focker Series|+Meet the Parents@2000
X-Men: The Fox / Marvel Universe|+X-Men@2000;+X-Men Origins: Wolverine@2009;+Deadpool@2016;The New Mutants@2020
Hell House LLC Film Series|+Hell House LLC@2015
The Indiana Jones Franchise|+Raiders of the Lost Ark@1981;tv:The Young Indiana Jones Chronicles@1992
The Scary Movie Franchise|+Scary Movie@2000
Planet of the Apes Franchise|+Planet of the Apes@1968;Planet of the Apes@2001;+Rise of the Planet of the Apes@2011;Kingdom of the Planet of the Apes@2024;tv:Planet of the Apes@1974#19;tv:Return to the Planet of the Apes@1975#12443
The Kantara Universe|Kantara@2022;Kantara: Chapter 1@2025#1083637
The Step Up Series|+Step Up@2006;tv:Step Up@2018
The American Pie Series|+American Pie@1999;+American Pie Presents: Band Camp@2005
The Naked Gun Franchise|tv:Police Squad!@1982;+The Naked Gun: From the Files of Police Squad!@1988;The Naked Gun@2025
The Paranormal Activity Universe|+Paranormal Activity@2007#23827;Paranormal Activity: Tokyo Night@2010
The Resident Evil Film Series|+Resident Evil@2002;Resident Evil: Welcome to Raccoon City@2021;Resident Evil@2026#1423191;Resident Evil: Degeneration@2008#13648;Resident Evil: Damnation@2012#133121;Resident Evil: Vendetta@2017#400136;Resident Evil: Death Island@2023#1083862
The Underworld Franchise|+Underworld@2003
A Nightmare on Elm Street Franchise|+A Nightmare on Elm Street@1984;Freddy vs. Jason@2003;A Nightmare on Elm Street@2010
`;

export const franchises = catalog.trim().split('\n').map((row) => {
    const [name, titles] = row.split('|');
    const slug = name.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    return { name, slug, titles: titles.split(';') };
});

const normalize = (title) => title.normalize('NFD').replace(/\p{M}/gu, '')
    .toLowerCase().replace(/[^a-z0-9]/g, '');
const requests = new Map();

function cachedFetch(path, params) {
    const key = JSON.stringify([path, params]);
    if (!requests.has(key)) {
        requests.set(key, tmdbFetch(path, params).catch((error) => {
            requests.delete(key);
            throw error;
        }));
    }
    return requests.get(key);
}

async function findTitle(reference) {
    const [query, id] = reference.replace(/^\+/, '').split('#');
    const type = query.startsWith('tv:') ? 'tv' : 'movie';
    if (id) {
        const item = await cachedFetch(`/${type}/${id}`);
        if (item.id !== Number(id)) throw new Error('Invalid TMDB title response');
        return { ...item, media_type: type };
    }
    const [title, year] = query.replace(/^tv:/, '').split('@');
    const searchTitle = type === 'movie' && ['Item 47', 'Agent Carter'].includes(title)
        ? `Marvel One-Shot: ${title}`
        : title;
    const expectedNames = [normalize(title), normalize(searchTitle)];
    let match;
    for (const query of new Set([searchTitle, title])) {
        const { results } = await cachedFetch(`/search/${type}`, { query });
        if (!Array.isArray(results)) throw new Error('Invalid TMDB search response');
        const matches = results.filter((item) =>
            [getTitle(item), item.original_title, item.original_name]
                .some((name) => name && expectedNames.includes(normalize(name))));
        match = matches.find((item) => getYear(item) === year)
            || matches.find((item) => Math.abs(Number(getYear(item)) - Number(year)) === 1);
        if (match) break;
    }
    return match ? { ...match, media_type: type } : null;
}

export async function getFranchiseCover(franchise, signal) {
    for (const reference of franchise.titles) {
        if (signal.aborted) return null;
        const item = await findTitle(reference).catch(() => null);
        if (item?.backdrop_path || item?.poster_path) return item;
    }
    return null;
}

async function resolveTitles(reference) {
    const item = await findTitle(reference);
    if (!item || !reference.startsWith('+')) return item ? [item] : [];

    const movie = await cachedFetch(`/movie/${item.id}`);
    if (!movie.belongs_to_collection) return [item];

    const { parts = [] } = await cachedFetch(`/collection/${movie.belongs_to_collection.id}`);
    return parts.length ? parts.map((part) => ({ ...part, media_type: 'movie' })) : [item];
}

export async function getFranchiseTitles(franchise, signal) {
    const titles = new Map();
    let unmatched = 0;
    let failed = 0;
    for (let start = 0; start < franchise.titles.length && !signal.aborted; start += 6) {
        const results = await Promise.allSettled(franchise.titles.slice(start, start + 6).map(resolveTitles));
        for (const result of results) {
            if (result.status === 'rejected') {
                failed++;
                continue;
            }
            if (!result.value.length) unmatched++;
            for (const item of result.value) titles.set(`${item.media_type}/${item.id}`, item);
        }
    }
    const items = [...titles.values()];
    if (franchise.titles.some((reference) => reference.startsWith('+'))) {
        items.sort((a, b) => (a.release_date || a.first_air_date || '9999')
            .localeCompare(b.release_date || b.first_air_date || '9999'));
    }
    return { items, unmatched, failed };
}
