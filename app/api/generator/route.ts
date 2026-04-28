import { NextRequest,NextResponse } from "next/server";
import { example_response } from "../data/response1";

export async function POST(request:NextRequest){

    const {prompt} = await request.json();
    console.log(prompt)


    return NextResponse.json(example_response)


}