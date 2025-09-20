import {Client, Databases, ID, Query, TablesDB} from "react-native-appwrite";

const DB_ID = process.env.EXPO_PUBLIC_APPWRITE_DB!;
const TABLE_ID = process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID!;
const ENDPOINT = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!;
const PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!;

const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT_ID);


const database = new TablesDB(client);

export const updateSearchCount = async (query: string, movie: Movie) => {
    try {
        const result = await database.listRows({
            databaseId: DB_ID,
            tableId: TABLE_ID,
            queries: [
                Query.equal('searchTerm', query)
            ]
        });

        if (result.rows.length > 0) {
            const existingMovie = result.rows[0];
            await database.updateRow({
                databaseId: DB_ID,
                tableId: TABLE_ID,
                rowId: existingMovie.$id,
                data: {
                    count: existingMovie["count"] + 1,
                }
            })
        } else {
            await database.createRow({
                databaseId: DB_ID,
                tableId: TABLE_ID,
                rowId: ID.unique(),
                data: {
                    searchTerm: query,
                    movie_id: movie.id,
                    count: 1,
                    poster_url: `https://media.themoviedb.org/t/p/w440_and_h660_face${movie.poster_path}`,
                    title: movie.title,
                }
            })
        }
    } catch (error) {
        console.log(error)
        throw error;
    }
}


export const getTrendingMovies = async (): Promise<TrendingMovie[] | undefined> => {
    try {
        const result = await database.listRows({
            databaseId: DB_ID,
            tableId: TABLE_ID,
            queries: [
                Query.limit(5),
                Query.orderDesc('count'),
            ]
        });
        return result.rows as unknown as TrendingMovie[];

    } catch (error) {
        console.log(error);
        return undefined;
    }
}