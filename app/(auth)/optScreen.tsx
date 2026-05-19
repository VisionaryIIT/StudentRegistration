import { useSignUp } from '@clerk/expo';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function OtpScreen() {
    const [code,setCode] =useState("");
    const router = useRouter();
    const {email}=useLocalSearchParams<{ email?: string | string[] }>()
    const{signUp, errors, fetchStatus}=useSignUp();
    const isLoading= fetchStatus==="fetching";
    const displayEmail = Array.isArray(email) ? email[0] : email;

    const onVerifyPress = async()=>{
        const { error } = await signUp.verifications.verifyEmailCode({
            code,
        });

        if(error){
            Alert.alert("Verification failed", error.message);
            return;
        }

        if(signUp.status==="complete"){
            await signUp.finalize({
                navigate:({decorateUrl})=>{
                    const url = decorateUrl("/");
                    router.replace(url as any);
                }
            })
        }
    }
    return (
    <View className="flex-1 px-6 py-12 text-black font-extrabold justify-center items-center">
    <Image source={require("../../assets/images/kribb.png")}
    className="w-32 h-16 mb-8 justify-center"
    resizeMode="contain"/>
    <Text className="text-gray-800 mb-2 text-3xl font-bold">Verify Account</Text>
    <Text className="text-gray-500 mb-2 text-xl ">We sent an Email to {displayEmail}</Text>
    <TextInput className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4"
        placeholder="Enter Verification Code"
        value={code}
        onChangeText={setCode}
        placeholderTextColor="#9CA3AF"
        keyboardType="number-pad"
        autoCapitalize="none"/>
    {errors.fields.code &&(
        <Text className="text-red-500 mb-4">
            {errors.fields.code.message}
        </Text>
    )}
    <TouchableOpacity onPress={onVerifyPress} disabled={isLoading}
    className="w-full bg-blue-600 py-4 rounded-xl items-center mb-4 justify-center">
    {isLoading?(
        <ActivityIndicator color="white"/>
    ): (<Text className="text-white font-bold text-base">Verify</Text>)}
    </TouchableOpacity>
    <TouchableOpacity onPress={()=>signUp.verifications.sendEmailCode()}
    className="py-2"><Text className="text-blue-600"> I need a New Code</Text></TouchableOpacity>
    </View>
    
        );  

}
