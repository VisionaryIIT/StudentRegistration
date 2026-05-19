//import liraries
import { useAuth, useSignUp } from '@clerk/expo';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';


export default function SignUp(){
    const{signUp, errors, fetchStatus}=useSignUp();
    const{isSignedIn}=useAuth();
    const router = useRouter();
    const [firstName,setfirstName] =useState("");
    const [lastName,setlastName] =useState("");
    const [email,setEmail] =useState("");
    const [password,setpassword] =useState("");
    const isLoading= fetchStatus==="fetching";
        if(signUp.status==="complete" || isSignedIn){
            return null;
        }
    const onSignUpPress =async()=>{
        const {error} = await signUp.password({
            emailAddress:email,
            password,
            firstName,
            lastName,
        })
        if (error){
            Alert.alert("Sign up failed", error.message);
            return;
        }
        if(!error){

            await signUp.verifications.sendEmailCode();
            router.push({
                pathname: "/optScreen",
                params: { email },
            });
        }
    }


    return (
        <ScrollView contentContainerStyle=
        {{flexGrow:1}}
        className="bg-white"
        keyboardShouldPersistTaps="handled">
        <View className="flex-1 px-6 py-12 text-black font-extrabold justify-center items-center">
            <Image source={require("../../assets/images/kribb.png")}
            className="w-32 h-16 mb-8 justify-center"
            resizeMode="contain"/>
        <Text className="text-gray-800 mb-2 text-3xl font-bold">Create account</Text>
        <View className="flex-row gap-3 mb-4">
            <TextInput className="flex-1 border border-gray-300 rounded-xl px-4 py-3"
                placeholder="FirstName"
                value={firstName}
                onChangeText={setfirstName}
                placeholderTextColor="black"
                autoCapitalize="words"/>
            <TextInput className="flex-1 border border-gray-300 rounded-xl px-4 py-3"
                placeholder="LastName"
                value={lastName}
                onChangeText={setlastName}
                placeholderTextColor="black"
                autoCapitalize="words"/>
        </View>
            <TextInput className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4"
                placeholder="email"
                value={email}
                onChangeText={setEmail}
                placeholderTextColor="black"
                autoCapitalize="none"
                keyboardType="email-address"/>
                {errors.fields.emailAddress &&(
                    <Text className="text-red-500 mb-4">
                        {errors.fields.emailAddress.message}
                    </Text>
                )}
            <TextInput className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4"
                placeholder="Password"
                value={password}
                onChangeText={setpassword}
                placeholderTextColor="black"
                secureTextEntry/>
                {errors.fields.password &&(
                    <Text className="text-red-500 mb-4">
                        {errors.fields.password.message}
                    </Text>
                )}
            <TouchableOpacity onPress={onSignUpPress} disabled={isLoading}
            className="w-full bg-blue-600 py-4 rounded-xl items-center mb-4 justify-center">
            {isLoading?(
                <ActivityIndicator color="white"/>
            ): (<Text className="text-white font-bold text-base">SignUp</Text>)}
            </TouchableOpacity>
            <View className="flex-row text-gray-500 "><Text>Already have an account? </Text></View>
            <Link href="/sign-in">
                <Text className="text-blue-600 font-semibold">SignIn</Text> 
            </Link>
            <View nativeID="clerk-captcha"/>
            

        </View>

        </ScrollView>

    );
};


//make this component available to the app

