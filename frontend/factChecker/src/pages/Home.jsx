import { useState } from "react";
import NavBar from "../Components/NavBar";
import Hero from "../Components/Hero";
import Input from "../Components/Input";
import ResultCard from "../Components/ResultCard";

function Home(){
    return(
    <>
        <NavBar></NavBar>
        <main>
                <Hero></Hero>
                <Input></Input>
                <ResultCard></ResultCard>
        </main>
    </>
    );
}

export default Home  