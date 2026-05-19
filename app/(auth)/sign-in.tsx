import { useSignIn } from '@clerk/expo';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

type VerificationStep = 'password' | 'mfa' | 'client_trust';
type SecondFactorMode = 'phone_code' | 'email_code' | 'totp' | 'backup_code';

export default function SignIn(){
    const{signIn, errors, fetchStatus}=useSignIn();
    const router = useRouter();
    const [email,setEmail] =useState("");
    const [password,setpassword] =useState("");
    const [code,setCode] =useState("");
    const [step,setStep] =useState<VerificationStep>("password");
    const [secondFactorMode,setSecondFactorMode] =useState<SecondFactorMode>("phone_code");
    const isLoading= fetchStatus==="fetching";

    const finalizeSignIn = async()=>{
        if(signIn.status!=="complete"){
            return false;
        }

        const { error } = await signIn.finalize({
            navigate:({session, decorateUrl})=>{
                if(session?.currentTask){
                    console.log(session.currentTask);
                    return;
                }

                const url = decorateUrl("/");
                router.replace(url as any);
            },
        });

        if(error){
            Alert.alert("Sign in failed", error.message);
            return false;
        }

        return true;
    }

    const prepareSecondFactor = async()=>{
        const supportedSecondFactors = signIn.supportedSecondFactors ?? [];
        const hasPhoneCode = supportedSecondFactors.some((factor)=>factor.strategy==="phone_code");
        const hasEmailCode = supportedSecondFactors.some((factor)=>factor.strategy==="email_code");
        const hasTotp = supportedSecondFactors.some((factor)=>factor.strategy==="totp");
        const hasBackupCode = supportedSecondFactors.some((factor)=>factor.strategy==="backup_code");

        if(hasPhoneCode){
            const { error } = await signIn.mfa.sendPhoneCode();
            if(error){
                Alert.alert("Verification failed", error.message);
                return;
            }
            setSecondFactorMode("phone_code");
        } else if(hasEmailCode){
            const { error } = await signIn.mfa.sendEmailCode();
            if(error){
                Alert.alert("Verification failed", error.message);
                return;
            }
            setSecondFactorMode("email_code");
        } else if(hasTotp){
            setSecondFactorMode("totp");
        } else if(hasBackupCode){
            setSecondFactorMode("backup_code");
        } else {
            Alert.alert("Verification required", "No supported second factor is available for this account.");
            return;
        }

        setCode("");
        setStep("mfa");
    }

    const onSignInPress =async()=>{
        const {error} = await signIn.password({
            emailAddress:email.trim(),
            password,
        });

        if (error){
            Alert.alert("Sign in failed", error.message);
            return;
        }

        if(await finalizeSignIn()){
            return;
        }

        if(signIn.status==="needs_second_factor"){
            await prepareSecondFactor();
            return;
        }

        if(signIn.status==="needs_client_trust"){
            const { error: sendError } = await signIn.emailCode.sendCode({
                emailAddress: email.trim(),
            });

            if(sendError){
                Alert.alert("Verification failed", sendError.message);
                return;
            }

            setCode("");
            setStep("client_trust");
            return;
        }

        Alert.alert("Sign in incomplete", "Please check your sign-in settings and try again.");
    }

    const onVerifyPress =async()=>{
        let error = null;

        if(step==="client_trust"){
            const result = await signIn.emailCode.verifyCode({ code });
            error = result.error;
        } else if(secondFactorMode==="phone_code"){
            const result = await signIn.mfa.verifyPhoneCode({ code });
            error = result.error;
        } else if(secondFactorMode==="email_code"){
            const result = await signIn.mfa.verifyEmailCode({ code });
            error = result.error;
        } else if(secondFactorMode==="totp"){
            const result = await signIn.mfa.verifyTOTP({ code });
            error = result.error;
        } else {
            const result = await signIn.mfa.verifyBackupCode({ code });
            error = result.error;
        }

        if(error){
            Alert.alert("Verification failed", error.message);
            return;
        }

        await finalizeSignIn();
    }

    const onResendCodePress =async()=>{
        if(step==="client_trust"){
            const { error } = await signIn.emailCode.sendCode({
                emailAddress: email.trim(),
            });
            if(error){
                Alert.alert("Verification failed", error.message);
            }
            return;
        }

        if(secondFactorMode==="phone_code"){
            const { error } = await signIn.mfa.sendPhoneCode();
            if(error){
                Alert.alert("Verification failed", error.message);
            }
            return;
        }

        if(secondFactorMode==="email_code"){
            const { error } = await signIn.mfa.sendEmailCode();
            if(error){
                Alert.alert("Verification failed", error.message);
            }
        }
    }

    if(step!=="password"){
        const title = step==="client_trust" ? "Verify this device" : "Verify your account";
        const message = step==="client_trust"
            ? `We sent a verification code to ${email}`
            : secondFactorMode==="totp"
                ? "Enter the code from your authenticator app"
                : secondFactorMode==="backup_code"
                    ? "Enter one of your backup codes"
                    : "Enter the verification code";

        return (
            <ScrollView contentContainerStyle={{flexGrow:1}}
            className="bg-white"
            keyboardShouldPersistTaps="handled">
            <View className="flex-1 px-6 py-12 text-black font-extrabold justify-center items-center">
                <Image source={require("../../assets/images/kribb.png")}
                className="w-32 h-16 mb-8 justify-center"
                resizeMode="contain"/>
                <Text className="text-gray-800 mb-2 text-3xl font-bold">{title}</Text>
                <Text className="text-gray-500 mb-4 text-base text-center">{message}</Text>
                <TextInput className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4"
                    placeholder="Enter code"
                    value={code}
                    onChangeText={setCode}
                    placeholderTextColor="black"
                    keyboardType={secondFactorMode==="backup_code" ? "default" : "number-pad"}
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
                {(step==="client_trust" || secondFactorMode==="phone_code" || secondFactorMode==="email_code") && (
                    <TouchableOpacity onPress={onResendCodePress}
                    className="py-2"><Text className="text-blue-600">I need a new code</Text></TouchableOpacity>
                )}
                <TouchableOpacity onPress={()=>setStep("password")}
                className="py-2"><Text className="text-gray-600">Back to sign in</Text></TouchableOpacity>
            </View>
            </ScrollView>
        );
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
        <Text className="text-gray-800 mb-2 text-3xl font-bold">Sign in</Text>
            <TextInput className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4"
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                placeholderTextColor="black"
                autoCapitalize="none"
                keyboardType="email-address"/>
                {errors.fields.identifier &&(
                    <Text className="text-red-500 mb-4">
                        {errors.fields.identifier.message}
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
            <TouchableOpacity onPress={onSignInPress} disabled={isLoading}
            className="w-full bg-blue-600 py-4 rounded-xl items-center mb-4 justify-center">
            {isLoading?(
                <ActivityIndicator color="white"/>
            ): (<Text className="text-white font-bold text-base">Sign in</Text>)}
            </TouchableOpacity>
            <View className="flex-row text-gray-500 "><Text>Do not have an account? </Text></View>
            <Link href="/sign-up">
                <Text className="text-blue-600 font-semibold">Sign up</Text>
            </Link>
        </View>
        </ScrollView>
    );
};
