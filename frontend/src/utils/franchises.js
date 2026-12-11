import { getTitle, getYear, tmdbFetch } from './tmdb';

// A leading + expands the anchor film's TMDB collection. Other rows use an
// explicit watch order so that cross-series entries and TV shows can be included.
// A trailing #ID pins a title whose TMDB name or release year differs from ours.
const catalog = `
The Marvel Cinematic Universe (MCU)|Iron Man@2008;The Incredible Hulk@2008;Iron Man 2@2010;Thor@2011;Captain America: The First Avenger@2011;The Avengers@2012;Item 47@2012;Iron Man 3@2013;Thor: The Dark World@2013;Agent Carter@2013;Captain America: The Winter Soldier@2014;Guardians of the Galaxy@2014;Avengers: Age of Ultron@2015;Ant-Man@2015;Captain America: Civil War@2016;Doctor Strange@2016;Guardians of the Galaxy Vol. 2@2017;Spider-Man: Homecoming@2017;Thor: Ragnarok@2017;Black Panther@2018;Avengers: Infinity War@2018;Ant-Man and the Wasp@2018;Captain Marvel@2019;Avengers: Endgame@2019;Spider-Man: Far From Home@2019;tv:WandaVision@2021;tv:The Falcon and the Winter Soldier@2021;tv:Loki@2021;Black Widow@2021;tv:What If...?@2021;Shang-Chi and the Legend of the Ten Rings@2021;Eternals@2021;tv:Hawkeye@2021;Spider-Man: No Way Home@2021;tv:Moon Knight@2022;Doctor Strange in the Multiverse of Madness@2022;tv:Ms. Marvel@2022;Thor: Love and Thunder@2022;tv:She-Hulk: Attorney at Law@2022;Werewolf by Night@2022;Black Panther: Wakanda Forever@2022;The Guardians of the Galaxy Holiday Special@2022;Ant-Man and the Wasp: Quantumania@2023;Guardians of the Galaxy Vol. 3@2023;tv:Secret Invasion@2023;The Marvels@2023;tv:Echo@2024;Deadpool & Wolverine@2024;tv:Agatha All Along@2024;Captain America: Brave New World@2025;tv:Daredevil: Born Again@2025;Thunderbolts*@2025;tv:Ironheart@2025;The Fantastic 4: First Steps@2025;tv:Wonder Man@2026
The Complete DCEU Saga|Man of Steel@2013;Batman v Superman: Dawn of Justice@2016;Suicide Squad@2016;Wonder Woman@2017;Justice League@2017;Aquaman@2018;Shazam!@2019;Birds of Prey@2020#495764;Wonder Woman 1984@2020;Zack Snyder's Justice League@2021;The Suicide Squad@2021;tv:Peacemaker@2022;Black Adam@2022;Shazam! Fury of the Gods@2023;The Flash@2023;Blue Beetle@2023;Aquaman and the Lost Kingdom@2023
Maddock Horror Comedy Universe (MHCU)|Stree@2018;Roohi@2021;Bhediya@2022;Munjya@2024;Stree 2@2024;Thamma@2025
James Gunn's DCU|tv:Creature Commandos@2024;Superman@2025;tv:Peacemaker@2022;Supergirl@2026
YRF Spy Universe|Ek Tha Tiger@2012;Tiger Zinda Hai@2017;War@2019;Pathaan@2023;Tiger 3@2023;War 2@2025
Star Wars Collection|Star Wars@1977;The Empire Strikes Back@1980;Return of the Jedi@1983;Star Wars: Episode I - The Phantom Menace@1999;Star Wars: Episode II - Attack of the Clones@2002;Star Wars: Episode III - Revenge of the Sith@2005;Star Wars: The Clone Wars@2008;tv:Star Wars: The Clone Wars@2008;tv:Star Wars Rebels@2014;Star Wars: The Force Awakens@2015;Rogue One: A Star Wars Story@2016;Star Wars: The Last Jedi@2017;Solo: A Star Wars Story@2018;tv:The Mandalorian@2019;Star Wars: The Rise of Skywalker@2019;tv:Star Wars: The Bad Batch@2021;tv:The Book of Boba Fett@2021;tv:Obi-Wan Kenobi@2022;tv:Andor@2022;tv:Ahsoka@2023;tv:The Acolyte@2024;tv:Star Wars: Skeleton Crew@2024
Before Trilogy|Before Sunrise@1995;Before Sunset@2004;Before Midnight@2013
Lokesh Cinematic Universe (LCU)|Kaithi@2019;Vikram@2022;Leo@2023
The Dune Universe|Dune@2021;Dune: Part Two@2024;tv:Dune: Prophecy@2024
DC Animated Movie Universe (DCAMU)|Justice League: The Flashpoint Paradox@2013;Justice League: War@2014;Son of Batman@2014;Justice League: Throne of Atlantis@2015;Batman vs. Robin@2015;Batman: Bad Blood@2016;Justice League vs. Teen Titans@2016;Justice League Dark@2017;Teen Titans: The Judas Contract@2017;Suicide Squad: Hell to Pay@2018;The Death of Superman@2018;Reign of the Supermen@2019;Batman: Hush@2019;Wonder Woman: Bloodlines@2019;Justice League Dark: Apokolips War@2020
Rohit Shetty's Cop Universe|Singham@2011;Singham Returns@2014;Simmba@2018;Sooryavanshi@2021;tv:Indian Police Force@2024;Singham Again@2024
Nasuverse|tv:Fate/stay night@2006;The Garden of Sinners: Overlooking View@2007;tv:Fate/Zero@2011;tv:Fate/stay night [Unlimited Blade Works]@2014;Fate/stay night: Heaven's Feel I. Presage Flower@2017;Fate/stay night: Heaven's Feel II. Lost Butterfly@2019;Fate/stay night: Heaven's Feel III. Spring Song@2020;tv:Tsukihime, Lunar Legend@2003#13915
The World Of Harry Potter|+Harry Potter and the Philosopher's Stone@2001;+Fantastic Beasts and Where to Find Them@2016
DC's Tomorrowverse|Superman: Man of Tomorrow@2020;Justice Society: World War II@2021;Batman: The Long Halloween, Part One@2021;Batman: The Long Halloween, Part Two@2021;Green Lantern: Beware My Power@2022;Legion of Super-Heroes@2023;Justice League: Warworld@2023;Justice League: Crisis on Infinite Earths Part One@2024;Justice League: Crisis on Infinite Earths Part Two@2024;Justice League: Crisis on Infinite Earths Part Three@2024
CW's Arrowverse|tv:Arrow@2012;tv:The Flash@2014;tv:Constantine@2014;tv:Supergirl@2015;tv:DC's Legends of Tomorrow@2016;tv:Black Lightning@2018;tv:Batwoman@2019
The Minions Franchise|+Despicable Me@2010;+Minions@2015
The Baahubali Universe|Baahubali: The Beginning@2015#256040;Baahubali 2: The Conclusion@2017#350312;tv:Baahubali: The Lost Legends@2017;tv:Baahubali: Crown of Blood@2024
The Jurassic Franchise|+Jurassic Park@1993;+Jurassic World@2015;tv:Jurassic World Camp Cretaceous@2020;tv:Jurassic World: Chaos Theory@2024;Jurassic World Rebirth@2025
Monsterverse Collection|Godzilla@2014;Kong: Skull Island@2017;Godzilla: King of the Monsters@2019;Godzilla vs. Kong@2021;tv:Skull Island@2023;tv:Monarch: Legacy of Monsters@2023;Godzilla x Kong: The New Empire@2024
Monogatari|tv:Monogatari@2009;Kizumonogatari Part 1: Tekketsu@2016;Kizumonogatari Part 2: Nekketsu@2016;Kizumonogatari Part 3: Reiketsu@2017
Evangelion Collection|tv:Neon Genesis Evangelion@1995;Neon Genesis Evangelion: Death & Rebirth@1997#21832;The End of Evangelion@1997#18491;+Evangelion: 1.0 You Are (Not) Alone@2007
The Fast and The Furious Series|+The Fast and the Furious@2001;Fast & Furious Presents: Hobbs & Shaw@2019
The John Wick Universe|+John Wick@2014;tv:The Continental: From the World of John Wick@2023;Ballerina@2025
Heists of Lupin The Third|tv:Lupin the Third@1971#31572;Lupin the Third: The Mystery of Mamo@1978;Lupin the Third: The Castle of Cagliostro@1979#15371;Lupin the Third: The First@2019#614587
One Piece Movies Collection|+One Piece: The Movie@2000;One Piece Film: Red@2022
Stories of Toy Story|+Toy Story@1995;Lightyear@2022
The Shrekverse|+Shrek@2001;+Puss in Boots@2011
Child's Play Franchise (The Chucky Collection)|+Child's Play@1988;Child's Play@2019;tv:Chucky@2021
The Tom and Jerry Stories|Puss Gets the Boot@1940;Tom and Jerry: The Movie@1992;Tom and Jerry: The Magic Ring@2002;Tom & Jerry@2021
The Evil Dead Series|+The Evil Dead@1981#764;Evil Dead@2013;tv:Ash vs Evil Dead@2015;Evil Dead Rise@2023
The Predator Collection|+Predator@1987;Prey@2022;Predator: Killer of Killers@2025;Predator: Badlands@2025
The Star Trek Collection|tv:Star Trek@1966;+Star Trek: The Motion Picture@1979;tv:Star Trek: The Next Generation@1987;+Star Trek: Generations@1994;+Star Trek@2009;tv:Star Trek: Discovery@2017;tv:Star Trek: Picard@2020;tv:Star Trek: Strange New Worlds@2022
The Pokemon Collection|tv:Pokémon@1997;+Pokémon: The First Movie@1998;Pokémon Detective Pikachu@2019
The Doraemon Collection|tv:Doraemon@1979;Doraemon: Nobita's Dinosaur@1980;tv:Doraemon@2005;+Stand by Me Doraemon@2014
The Dungeons & Dragons Collection|tv:Dungeons & Dragons@1983;+Dungeons & Dragons@2000;Dungeons & Dragons: Honor Among Thieves@2023
The Terminator Franchise|+The Terminator@1984;tv:Terminator: The Sarah Connor Chronicles@2008;tv:Terminator Zero@2024
The Violence Jack Collection|Violence Jack: Harlem Bomber@1986#59332;Violence Jack: Evil Town@1988;Violence Jack: Hell's Wind@1990
Godzilla Singular Point Franchise|tv:Godzilla Singular Point@2021
The Ben 10 Collection|tv:Ben 10@2005;Ben 10: Secret of the Omnitrix@2007;Ben 10: Race Against Time@2007;tv:Ben 10: Alien Force@2008;Ben 10: Alien Swarm@2009;tv:Ben 10: Ultimate Alien@2010;tv:Ben 10: Omniverse@2012;tv:Ben 10@2016
Friday The 13th Series|+Friday the 13th@1980;Freddy vs. Jason@2003;Friday the 13th@2009
The ALIEN Franchise|+Alien@1979;+Prometheus@2012;Alien: Romulus@2024;tv:Alien: Earth@2025
The Purge Series|+The Purge@2013;tv:The Purge@2018
The World of Transformers|+Transformers@2007;Bumblebee@2018;Transformers: Rise of the Beasts@2023;Transformers One@2024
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
The Hobbit & LOTR Universe|+The Lord of the Rings: The Fellowship of the Ring@2001;+The Hobbit: An Unexpected Journey@2012;tv:The Lord of the Rings: The Rings of Power@2022;The Lord of the Rings: The War of the Rohirrim@2024
The Adventures of Captain Harlock|tv:Space Pirate Captain Harlock@1978;Arcadia of My Youth@1982;tv:Captain Herlock: The Endless Odyssey@2002#61155;Harlock: Space Pirate@2013#192577
The Rocky Universe|+Rocky@1976;+Creed@2015
The Mission: Impossible Series|+Mission: Impossible@1996
Live Action Kenshin Films|+Rurouni Kenshin Part I: Origins@2012
The Wrong Turn Series|+Wrong Turn@2003;Wrong Turn@2021
Cases of The Texas Chainsaw Massacres|+The Texas Chain Saw Massacre@1974;+The Texas Chainsaw Massacre@2003;Texas Chainsaw 3D@2013;Leatherface@2017;Texas Chainsaw Massacre@2022
The James Bond Collection|+Dr. No@1962;Casino Royale@1967;Never Say Never Again@1983
The Omen Collection|+The Omen@1976;The Omen@2006;The First Omen@2024
The Big Bang Theory Franchise|tv:The Big Bang Theory@2007;tv:Young Sheldon@2017;tv:Georgie & Mandy's First Marriage@2024
The Apu Trilogy|Pather Panchali@1955;Aparajito@1956;Apur Sansar@1959#896
Partition Trilogy|Meghe Dhaka Tara@1960#59239;Komal Gandhar@1961#167124;Subarnarekha@1965#86303
Three Color Trilogy|Three Colors: Blue@1993;Three Colors: White@1994;Three Colors: Red@1994
Human Condition Trilogy|The Human Condition I: No Greater Love@1959;The Human Condition II: Road to Eternity@1959;The Human Condition III: A Soldier's Prayer@1961
The Vengeance Trilogy|Sympathy for Mr. Vengeance@2002;Oldboy@2003;Lady Vengeance@2005
Index Franchise|tv:A Certain Magical Index@2008;tv:A Certain Scientific Railgun@2009;A Certain Magical Index: The Miracle of Endymion@2013;tv:A Certain Scientific Accelerator@2019
Dollars Trilogy|A Fistful of Dollars@1964;For a Few Dollars More@1965;The Good, the Bad and the Ugly@1966
The Vampire Diaries Universe|tv:The Vampire Diaries@2009;tv:The Originals@2013;tv:Legacies@2018
The Twilight Saga|+Twilight@2008
50 Shades Trilogy|+Fifty Shades of Grey@2015
The Culpables series|+My Fault@2023
The Sniper Collection|+Sniper@1993
The Jumanji World|+Jumanji@1995;Zathura: A Space Adventure@2005;Jumanji: Welcome to the Jungle@2017;Jumanji: The Next Level@2019
The Blade Runner Universe|Blade Runner@1982;2036: Nexus Dawn@2017;2048: Nowhere to Run@2017;Blade Runner: Black Out 2022@2017;Blade Runner 2049@2017;tv:Blade Runner: Black Lotus@2021
Sony's Spider-Man Universe|+Venom@2018;Morbius@2022;Madame Web@2024;Kraven the Hunter@2024
The Mummy Collection (Rick O'Connell Series)|+The Mummy@1999
The Death Race Franchise|Death Race 2000@1975;+Death Race@2008;Death Race 2050@2017
The Spy Kids Collection|+Spy Kids@2001;Spy Kids: Armageddon@2023
The M3GAN (MEGAN) Franchise|M3GAN@2022;M3GAN 2.0@2025
Sam Raimi's Spider-Man Trilogy|Spider-Man@2002;Spider-Man 2@2004;Spider-Man 3@2007
The Matrix Franchise|+The Matrix@1999;The Animatrix@2003
The Ocean's Universe|+Ocean's Eleven@2001;Ocean's Eight@2018
The Focker Series|+Meet the Parents@2000
X-Men: The Fox / Marvel Universe|+X-Men@2000;+X-Men Origins: Wolverine@2009;+Deadpool@2016;The New Mutants@2020
Hell House LLC Film Series|+Hell House LLC@2015
The Indiana Jones Franchise|+Raiders of the Lost Ark@1981;tv:The Young Indiana Jones Chronicles@1992
The Scary Movie Franchise|+Scary Movie@2000
Planet of the Apes Franchise|+Planet of the Apes@1968;Planet of the Apes@2001;+Rise of the Planet of the Apes@2011;Kingdom of the Planet of the Apes@2024
The Kantara Universe|Kantara@2022;Kantara: Chapter 1@2025#1083637
The Step Up Series|+Step Up@2006;tv:Step Up@2018
The American Pie Series|+American Pie@1999;+American Pie Presents: Band Camp@2005
The Naked Gun Franchise|tv:Police Squad!@1982;+The Naked Gun: From the Files of Police Squad!@1988;The Naked Gun@2025
The Paranormal Activity Universe|+Paranormal Activity@2007#23827;Paranormal Activity: Tokyo Night@2010
The Resident Evil Film Series|+Resident Evil@2002;Resident Evil: Welcome to Raccoon City@2021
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
