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
// import CardPages from './CardPage';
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

const CArdUserFerom = ({ book }: CardPageProps) => {

    console.log("Received Book:", book);

    if (!book) return <p>Book data not found!</p>;

    return (

       <div>
         <Card className="relative mx-auto w-full max-w-sm pt-0">
      
      <CardHeader>
        <CardAction>
          <Badge variant="secondary">{book.category}</Badge>
        </CardAction>
        <CardTitle>{book.userName}</CardTitle>
        <CardTitle>{book._id}</CardTitle>
        <CardTitle>{book.title}</CardTitle>
        <CardTitle>{book.copies}</CardTitle>
        <CardTitle>{book.image}</CardTitle>
        <CardDescription>
          {book.description}
        </CardDescription>
      </CardHeader>
      <CardFooter>
       <Link href="./add-book">
       <Button className="w-full" >View Event</Button></Link>
      </CardFooter>
    </Card>
       </div>

    );
};

export default CArdUserFerom;