"use strict";

/*
 * Secret word collections.
 *
 * To add or remove words, edit the lists below. Words are separated by spaces
 * or line breaks, so every entry must be a single word. The two languages are
 * independent: a word does not need a counterpart in the other list.
 *
 * After changing this file, raise the version in service-worker.js so that
 * installed copies of the app download the new list.
 */

// Turns the text blocks into one array. The Set drops accidental duplicates.
function toWordList(...blocks) {
  return [...new Set(blocks.join(" ").trim().split(/\s+/))];
}

const WORDS = {
  en: toWordList(
    // Everyday objects
    `Umbrella Backpack Wallet Sunglasses Notebook Scissors Candle Balloon
     Necklace Suitcase Keychain Lipstick Perfume Envelope Newspaper Calendar
     Whistle Lighter Ladder Hammer Magnet Dice Trophy Mask Feather Coin`,
    // Animals
    `Kangaroo Elephant Penguin Dolphin Giraffe Octopus Hedgehog Crocodile
     Butterfly Peacock Squirrel Flamingo Chameleon Raccoon Jellyfish Owl
     Hamster Gorilla Camel Lobster Turtle Wolf Bat Spider Panda Shark`,
    // Food and drinks
    `Pineapple Watermelon Pizza Chocolate Hamburger Spaghetti Pancake Popcorn
     Avocado Coffee Lemonade Champagne Cheese Honey Sushi Burrito Croissant
     Garlic Strawberry Pretzel Mustard Omelette Smoothie Whiskey Lasagna
     Coconut Donut Ketchup`,
    // Places and locations
    `Lighthouse Airport Library Hospital Casino Museum Castle Supermarket
     Cemetery Beach Prison Stadium Aquarium Bakery Church Playground Cinema
     Lobby Harbor Farm Circus Nightclub School Pharmacy Restaurant Pyramid`,
    // Countries and cities
    `Japan Brazil Egypt Australia Italy Iceland Mexico India Canada Greece
     Switzerland Norway Jamaica Paris London Tokyo Venice Dubai Barcelona
     Amsterdam Sydney Berlin Istanbul Budapest Hollywood Chicago`,
    // Famous people
    `Einstein Shakespeare Mozart Picasso Napoleon Cleopatra Madonna Beyoncé
     Beethoven Gandhi Newton Messi Ronaldo Rihanna Eminem Shakira Elvis
     Houdini Columbus Darwin Oprah Tesla Schwarzenegger Obama Adele Spielberg`,
    // Fictional characters
    `Batman Superman Sherlock Dracula Pikachu Shrek Cinderella Gandalf Voldemort
     Hulk Yoda Pinocchio Tarzan Zorro Garfield Godzilla Rapunzel Simba
     Frankenstein Rambo Popeye Scooby Mario Barbie Joker Spiderman`,
    // Movies and TV shows
    `Titanic Avatar Gladiator Inception Matrix Jaws Frozen Friends Simpsons
     Ratatouille Casablanca Terminator Survivor Bridgerton Ghostbusters
     Jumanji Rocky Alien Psycho Madagascar Chernobyl Westworld Gravity`,
    // Brands and companies
    `Google Netflix Ferrari Nike Lego Starbucks Spotify Amazon Disney Adidas
     Nintendo Samsung Rolex Gucci Pepsi Toyota Instagram YouTube Airbnb Uber
     Porsche Nutella Pringles Microsoft Heineken Ikea`,
    // Activities and hobbies
    `Camping Dancing Fishing Painting Karaoke Yoga Gardening Knitting Hiking
     Photography Shopping Cooking Meditation Skydiving Chess Poker Bowling
     Pottery Sunbathing Juggling Birdwatching Baking Gossiping Tattooing`,
    // Professions
    `Firefighter Astronaut Dentist Detective Plumber Teacher Magician Surgeon
     Waiter Photographer Architect Lifeguard Barber Butcher Journalist Lawyer
     Pilot Farmer Ballerina Bodyguard Referee Librarian Spy Mechanic Carpenter
     Bartender`,
    // Nature
    `Volcano Mushroom Rainbow Waterfall Desert Glacier Thunderstorm Island
     Jungle Sunflower Cactus Tornado Avalanche Moonlight Earthquake Cave Coral
     Snowflake Diamond Swamp Meadow Ocean Eclipse Bamboo Fog Campfire`,
    // Technology
    `Robot Smartphone Laptop Satellite Drone Headphones Printer Microscope
     Telescope Battery Password Bluetooth Keyboard Hologram Television Camera
     Emoji Podcast Website Calculator Flashlight Radio Selfie Algorithm Wifi
     Microphone`,
    // Household items
    `Toothbrush Refrigerator Pillow Mirror Vacuum Toaster Blanket Curtain
     Bathtub Chandelier Dishwasher Doorbell Bookshelf Mattress Broom Kettle
     Carpet Armchair Sponge Microwave Corkscrew Fireplace Hanger Toilet
     Blender Towel`,
    // Transportation
    `Airplane Bicycle Elevator Helicopter Submarine Motorcycle Ambulance Tractor
     Taxi Train Skateboard Limousine Spaceship Sailboat Scooter Tram Canoe
     Bulldozer Parachute Escalator Ferry Rocket Truck Wheelchair`,
    // Sports
    `Football Basketball Tennis Boxing Surfing Golf Swimming Volleyball
     Gymnastics Karate Snowboarding Archery Hockey Marathon Wrestling Rugby
     Fencing Badminton Cricket Skiing Baseball Weightlifting Cycling Olympics`,
    // Concepts and abstract ideas
    `Freedom Jealousy Love Time Luck Karma Nightmare Silence Revenge Secret
     Nostalgia Courage Gravitation Happiness Fear Justice Dream Friendship
     Chaos Destiny Lie Boredom Fame Hangover Wisdom Betrayal`,
    // Celebrations and fantasy
    `Unicorn Snowman Birthday Wedding Halloween Christmas Vampire Zombie Mermaid
     Dragon Ghost Pirate Ninja Wizard Fireworks Honeymoon Tombstone Santa
     Werewolf Treasure`
  ),

  hu: toWordList(
    // Hétköznapi tárgyak
    `Esernyő Hátizsák Pénztárca Napszemüveg Füzet Olló Gyertya Lufi Nyaklánc
     Bőrönd Kulcstartó Rúzs Parfüm Boríték Újság Naptár Síp Öngyújtó Létra
     Kalapács Mágnes Dobókocka Kupa Álarc Toll Pénzérme Karóra`,
    // Állatok
    `Kenguru Elefánt Pingvin Delfin Zsiráf Polip Sündisznó Krokodil Pillangó
     Páva Mókus Flamingó Kaméleon Mosómedve Medúza Bagoly Hörcsög Gorilla Teve
     Teknős Farkas Denevér Pók Cápa Gólya Puli Katicabogár Szürkemarha`,
    // Ételek és italok
    `Ananász Görögdinnye Gulyás Lángos Pálinka Fröccs Főzelék Halászlé
     Pogácsa Kürtőskalács Csokoládé Palacsinta Kolbász Rétes Dobostorta
     Paprika Fokhagyma Eper Tejföl Pörkölt Szalámi Limonádé Kávé Sajt Méz
     Bejgli Lecsó Uborka Rántotta Unicum`,
    // Helyek
    `Világítótorony Repülőtér Könyvtár Kórház Kaszinó Múzeum Várkastély Temető
     Strand Börtön Stadion Akvárium Pékség Templom Játszótér Mozi Kikötő Tanya
     Cirkusz Iskola Gyógyszertár Étterem Piac Romkocsma Gyógyfürdő Állatkert
     Benzinkút Vidámpark`,
    // Országok és városok
    `Japán Brazília Egyiptom Ausztrália Olaszország Izland Mexikó India Kanada
     Görögország Svájc Horvátország Párizs London Tokió Velence Dubaj Barcelona
     Amszterdam Bécs Isztambul Budapest Debrecen Szeged Pécs Eger Róma`,
    // Híres emberek
    `Einstein Shakespeare Mozart Picasso Napóleon Kleopátra Madonna Puskás Petőfi
     Kossuth Rubik Liszt Bartók Széchenyi Houdini Beethoven Gandhi Newton Messi
     Ronaldo Kolumbusz Darwin Hofi Semmelweis Munkácsy Szoboszlai Rihanna`,
    // Kitalált szereplők
    `Batman Superman Drakula Shrek Hamupipőke Gandalf Hófehérke Pinokkió Tarzan
     Zorro Garfield Godzilla Micimackó Pókember Joker Barbie Süsü Vuk Mazsola
     Mézga Piroska Frankenstein Rambo Popeye Csipkerózsika Pikachu`,
    // Filmek és sorozatok
    `Titanic Avatar Gladiátor Mátrix Jégvarázs Jóbarátok Macskafogó Terminátor
     Casablanca Kincsem Üvegtigris Psycho Csernobil Eredet Dallas Keresztapa
     Szomszédok Oroszlánkirály Rocky Jumanji Madagaszkár Sherlock`,
    // Márkák és cégek
    `Google Netflix Ferrari Nike Lego Spotify Disney Adidas Nintendo Samsung
     Rolex Gucci Pepsi Toyota Instagram YouTube Porsche Nutella Trabant Ikarus
     Lidl IKEA Heineken Tisza Suzuki Pick`,
    // Tevékenységek és hobbik
    `Kempingezés Táncolás Horgászat Festés Karaoke Jóga Kertészkedés Kötés
     Túrázás Fényképezés Vásárlás Főzés Meditáció Ejtőernyőzés Sakk Póker
     Bowling Fazekasság Napozás Zsonglőrködés Olvasás Keresztrejtvény Ulti
     Gombászás Barkácsolás Bújócska`,
    // Foglalkozások
    `Tűzoltó Űrhajós Fogorvos Nyomozó Kéményseprő Tanár Bűvész Sebész
     Pincér Építész Vízimentő Borbély Hentes Újságíró Ügyvéd Pilóta Balerina
     Testőr Játékvezető Könyvtáros Kém Autószerelő Asztalos Pultos Postás
     Rendőr Kalauz`,
    // Természet
    `Vulkán Gomba Szivárvány Vízesés Sivatag Gleccser Zivatar Sziget Dzsungel
     Napraforgó Kaktusz Tornádó Lavina Holdfény Földrengés Barlang Korall
     Hópehely Gyémánt Mocsár Tenger Napfogyatkozás Bambusz Köd Tábortűz Balaton
     Duna Tulipán`,
    // Technológia
    `Robot Okostelefon Számítógép Műhold Drón Fejhallgató Nyomtató Mikroszkóp
     Távcső Elem Jelszó Billentyűzet Hologram Televízió Fényképezőgép Hangulatjel
     Podcast Weboldal Számológép Zseblámpa Rádió Szelfi Algoritmus Mikrofon
     Töltő Távirányító`,
    // Háztartás
    `Fogkefe Hűtőszekrény Párna Tükör Porszívó Kenyérpirító Takaró Függöny Kád
     Csillár Mosogatógép Csengő Könyvespolc Matrac Seprű Vízforraló Szőnyeg
     Fotel Szivacs Mikró Dugóhúzó Kandalló Vállfa Vécé Turmixgép Törölköző
     Vasaló Fakanál`,
    // Közlekedés
    `Repülőgép Kerékpár Lift Helikopter Tengeralattjáró Motorkerékpár Mentőautó
     Traktor Taxi Vonat Gördeszka Limuzin Űrhajó Vitorlás Roller Villamos Kenu
     Ejtőernyő Mozgólépcső Komp Rakéta Teherautó Troli Metró Hőlégballon Talicska`,
    // Sport
    `Labdarúgás Kosárlabda Tenisz Ökölvívás Szörfözés Golf Úszás Röplabda Torna
     Karate Snowboard Íjászat Jégkorong Maraton Birkózás Rögbi Vívás Tollaslabda
     Síelés Kézilabda Vízilabda Súlyemelés Asztalitenisz Gyorskorcsolya Olimpia
     Falmászás`,
    // Fogalmak
    `Szabadság Féltékenység Szerelem Idő Szerencse Karma Rémálom Csend Bosszú
     Titok Nosztalgia Bátorság Gravitáció Boldogság Félelem Igazság Álom Barátság
     Káosz Sors Hazugság Unalom Hírnév Másnaposság Bölcsesség Árulás`,
    // Ünnepek és mesevilág
    `Egyszarvú Hóember Születésnap Esküvő Karácsony Húsvét Locsolkodás Szilveszter
     Vámpír Zombi Sellő Sárkány Szellem Kalóz Nindzsa Varázsló Tűzijáték Nászút
     Mikulás Vérfarkas Kincs Boszorkány Busójárás Ballagás`
  ),
};
