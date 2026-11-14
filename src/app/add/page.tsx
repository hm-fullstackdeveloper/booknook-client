
import type { Book } from "@/lib/api"

import CArdUserFerom from "../card/page";


const page = async () => {
    const res = await fetch('http://localhost:5000/books');

    console.log("API Status:", res.status);

    const data = (await res.json()) as Book[];

    console.log("Full API Response:", data);

    return (
        <div>
            <h2>API Test</h2>
            <h2>{data.length}</h2>

            <div>
                {data.map((book) => (
                    <CArdUserFerom key={book._id} book={book} />
                ))}
            </div>
        </div>
    );
};

export default page;
