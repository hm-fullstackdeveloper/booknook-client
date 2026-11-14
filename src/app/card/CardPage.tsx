
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  CardAction,
  CardDescription,
  CardFooter,
  Card,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Link from "next/link";

type CardPageProps = {
    book: {
        _id: string;
        title: string;
        author: string;
        category: string;
        copies: number;
        description: string;
        userName: string;
        userEmail: string;
        image: string;
        dateAdded: string;
    };
};

const CardPage = ({ book }: CardPageProps) => {

    console.log("Received Book:", book);

    return (
       <div>
         <Card className="relative mx-auto w-full max-w-sm pt-0">

          <CardHeader>
            <CardAction>
              <Badge variant="secondary">{book.category}</Badge>
            </CardAction>

            <CardTitle>{book.title}</CardTitle>
            <CardTitle>{book.author}</CardTitle>
            <CardTitle>{book.copies}</CardTitle>

            <CardDescription>
              {book.description}
            </CardDescription>
          </CardHeader>

          <CardFooter>
            <Link href="/add">
              <Button className="w-full">View Book</Button>
            </Link>
          </CardFooter>
        </Card>
       </div>
    );
};

export default CardPage;
